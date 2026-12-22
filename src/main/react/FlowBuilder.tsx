import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

// ============================================================
// Domain types
// ============================================================
export interface Tag {
  id?: number;
  tagClass: string;
  name: string;
  descr: string;
}

export interface Sensor {
  id: number; name: string; jwt: string; mqttTopic: string;
  houseId: number; value: number | null; storesLog: boolean; online: boolean;
  tags?: Tag[];
}

export interface Actuator {
  id: number; name: string; jwt: string; mqttTopic: string;
  houseId: number; online: boolean;
  tags?: Tag[];
}

export interface ConditionSensor { id: number | null; sensor: Sensor; num: number; }
export interface ActionActuator  { id: number | null; actuator: Actuator; num: number; }

export interface ScenarioCondition {
  id: number | null;
  compiledExpression: string;
  conditionSensors: ConditionSensor[];
}
export interface ScenarioAction {
  id: number | null;
  compiledExpression: string;
  actionActuators: ActionActuator[];
}
export interface Scenario {
  id: number;
  name: string;
  descr: string;
  userId: number;
  active: boolean;
  conditions: ScenarioCondition[];
  actions: ScenarioAction[];
  tags: Tag[];
}

// ============================================================
// Operations
// ============================================================
export type OperationType =
  | 'ADD' | 'SUBTRACT' | 'MULTIPLY' | 'DIVIDE'
  | 'GT' | 'LT' | 'GTE' | 'LTE' | 'EQ' | 'NEQ'
  | 'AND' | 'OR' | 'NOT' | 'IF';

export interface OperationDef {
  type: OperationType;
  label: string;
  inputs: number;
  outputs: number;
  category: 'math' | 'compare' | 'logic' | 'control';
}

export const OPERATIONS: OperationDef[] = [
  { type: 'ADD',      label: '(+)',            inputs: 2, outputs: 1, category: 'math' },
  { type: 'SUBTRACT', label: '(-)',       inputs: 2, outputs: 1, category: 'math' },
  { type: 'MULTIPLY', label: '(×)',       inputs: 2, outputs: 1, category: 'math' },
  { type: 'DIVIDE',   label: '(÷)',         inputs: 2, outputs: 1, category: 'math' },
  { type: 'GT',       label: '(>)',        inputs: 2, outputs: 1, category: 'compare' },
  { type: 'LT',       label: '(<)',           inputs: 2, outputs: 1, category: 'compare' },
  { type: 'GTE',      label: '(>=)', inputs: 2, outputs: 1, category: 'compare' },
  { type: 'LTE',      label: '(<=)',    inputs: 2, outputs: 1, category: 'compare' },
  { type: 'EQ',       label: '(=)',         inputs: 2, outputs: 1, category: 'compare' },
  { type: 'NEQ',      label: '(!=)',    inputs: 2, outputs: 1, category: 'compare' },
  { type: 'AND',      label: 'И',                inputs: 2, outputs: 1, category: 'logic' },
  { type: 'OR',       label: 'ИЛИ',                 inputs: 2, outputs: 1, category: 'logic' },
  { type: 'NOT',      label: 'НЕТ',                inputs: 1, outputs: 1, category: 'logic' },
  { type: 'IF',       label: 'ЕСЛИ',          inputs: 3, outputs: 1, category: 'control' },
];

// ============================================================
// Graph Types
// ============================================================
export interface SensorNode   { kind: 'sensor';    id: string; sensor: Sensor;             x: number; y: number; }
export interface ActuatorNode { kind: 'actuator';  id: string; actuator: Actuator;         x: number; y: number; }
export interface OperationNode{ kind: 'operation'; id: string; operation: OperationDef;    x: number; y: number; }
export interface ConstNode    { kind: 'const';     id: string; value: number; raw: string; x: number; y: number; }
export interface TextNode     { kind: 'text';      id: string; value: string;              x: number; y: number; }

export interface CommandNode {
  kind: 'command';
  id: string;
  inputs: number;
  x: number;
  y: number;
}

export type GraphNode = SensorNode | ActuatorNode | OperationNode | ConstNode | TextNode | CommandNode;
export interface Edge { id: string; from: string; to: string; inputIndex: number; }

const MAX_COMMAND_INPUTS = 9;
const MIN_COMMAND_INPUTS = 1;
const COMMAND_INPUT_TOP = 55;
const COMMAND_INPUT_SPACING = 25;

let idCounter = 0;
const nextId = () => `n_${Date.now()}_${idCounter++}`;

export interface SerializeOptions {
  scenarioId?: number;
  name?: string;
  descr?: string;
  userId?: number;
}

// ============================================================
// Compiler (Graph to Scenario)
// ============================================================
function buildSensorNumMap(nodes: GraphNode[], edges: Edge[]): Map<number, number> {
  const used = new Set<number>();
  const order: number[] = [];
  const walk = (id: string, seen: Set<string>) => {
    if (seen.has(id)) return;
    seen.add(id);
    const n = nodes.find((x) => x.id === id);
    if (!n) return;
    if (n.kind === 'sensor' && !used.has(n.sensor.id)) {
      used.add(n.sensor.id);
      order.push(n.sensor.id);
    }
    for (const e of edges.filter((ed) => ed.to === id)) walk(e.from, seen);
  };
  
  const roots = [
    ...nodes.filter((n) => n.kind === 'actuator'),
    ...nodes.filter((n) => n.kind !== 'actuator'),
  ].filter((n) => !edges.some((e) => e.from === n.id));
  
  for (const n of roots) walk(n.id, new Set());
  
  for (const n of nodes) {
    if (n.kind === 'sensor' && !used.has(n.sensor.id)) {
      used.add(n.sensor.id);
      order.push(n.sensor.id);
    }
  }
  const map = new Map<number, number>();
  order.forEach((sensorId, i) => map.set(sensorId, i));
  return map;
}

export function graphToScenario(
  nodes: GraphNode[],
  edges: Edge[],
  opts: SerializeOptions = {},
  scenarioTags: Tag[] = [],
  initialScenario: Scenario | undefined,
): Scenario {
  const getNode = (id: string) => nodes.find((n) => n.id === id);
  const inEdge = (id: string, idx: number) =>
    edges.find((e) => e.to === id && e.inputIndex === idx);

  const actuatorNodes = nodes.filter((n): n is ActuatorNode => n.kind === 'actuator');
  const activeActuators = actuatorNodes.filter(a => edges.some(e => e.to === a.id && e.inputIndex === 0));

  const conditionRoots = new Set<string>();
  for (const a of activeActuators) {
    const e = edges.find(ed => ed.to === a.id && ed.inputIndex === 0);
    if (e) conditionRoots.add(e.from);
  }

  const sensorNum = buildSensorNumMap(nodes, edges);
  const visited = new Set<string>();

  const compile = (nodeId: string): string => {
    if (visited.has(nodeId)) return 'NULL';
    visited.add(nodeId);
    const n = getNode(nodeId);
    if (!n) return 'NULL';

    let result = '';
    if (n.kind === 'sensor') {
      const num = sensorNum.get(n.sensor.id);
      result = num === undefined ? 'NULL' : `v${num}`;
    } else if (n.kind === 'const') {
      result = String(n.value);
    } else if (n.kind === 'actuator') {
      result = 'NULL';
    } else if (n.kind === 'text') {
      result = '"' + n.value + '"';
    } else if (n.kind === 'command') {
      const cmdEdge = inEdge(nodeId, 0);
      if (!cmdEdge) {
        result = 'NULL';
      } else {
        const cmdStr = compile(cmdEdge.from);
        if (cmdStr === 'NULL') {
          result = 'NULL';
        } else {
          const args: string[] = [];
          for (let i = 1; i < n.inputs; i++) {
            const e = inEdge(nodeId, i);
            if (e) args.push(compile(e.from));
          }
          result = JSON.stringify([cmdStr, ...args]);
        }
      }
    } else {
      const args = Array.from({ length: n.operation.inputs }, (_, i) => {
        const e = inEdge(nodeId, i);
        return e ? compile(e.from) : 'NULL';
      });
      switch (n.operation.type) {
        case 'ADD':      result = `(${args[0]} + ${args[1]})`; break;
        case 'SUBTRACT': result = `(${args[0]} - ${args[1]})`; break;
        case 'MULTIPLY': result = `(${args[0]} * ${args[1]})`; break;
        case 'DIVIDE':   result = `(${args[0]} / ${args[1]})`; break;
        case 'GT':       result = `(${args[0]} > ${args[1]})`; break;
        case 'LT':       result = `(${args[0]} < ${args[1]})`; break;
        case 'GTE':      result = `(${args[0]} >= ${args[1]})`; break;
        case 'LTE':      result = `(${args[0]} <= ${args[1]})`; break;
        case 'EQ':       result = `(${args[0]} = ${args[1]})`; break;
        case 'NEQ':      result = `(${args[0]} != ${args[1]})`; break;
        case 'AND':      result = `(${args[0]} AND ${args[1]})`; break;
        case 'OR':       result = `(${args[0]} OR ${args[1]})`; break;
        case 'NOT':      result = `(NOT ${args[0]})`; break;
        case 'IF':       result = `IF(${args[0]}, ${args[1]}, ${args[2]})`; break;
        default:         result = 'NULL';
      }
    }
    visited.delete(nodeId);
    return result;
  };

  const conditionExprs = Array.from(conditionRoots)
    .map(id => compile(id))
    .filter(s => s && s !== 'NULL');

  const compiledCondition = conditionExprs.length === 0
    ? ''
    : conditionExprs.length === 1
      ? conditionExprs[0]
      : conditionExprs.map(e => `(${e})`).join(' AND ');

  const conditionSensors: ConditionSensor[] = Array.from(sensorNum.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([sensorId, num]) => {
      const node = nodes.find((n): n is SensorNode => n.kind === 'sensor' && n.sensor.id === sensorId);
      if (!node) return null;
      return { id: null, sensor: node.sensor, num };
    })
    .filter((x): x is ConditionSensor => x !== null);

  const actionActuators: ActionActuator[] = activeActuators.map((a, i) => ({
    id: null,
    actuator: a.actuator,
    num: i + 1,
  }));

  // Формируем compiledExpression для Action "1:val 2:val"
  const actionParts: string[] = [];
  activeActuators.forEach((a, i) => {
    const num = i + 1;
    const e = edges.find(ed => ed.to === a.id && ed.inputIndex === 1);
    let payloadVal = '';
    
    if (e) {
      payloadVal = compile(e.from);
    }
    
    actionParts.push(`"${num}":${payloadVal || '0'}`);
  });

  const compiledAction = '{' + actionParts.join(',') + '}';

  console.log(opts);
  return {
    id: opts.scenarioId ?? 0,
    name: opts.name ?? 'Без названия',
    descr: opts.descr ?? '',
    userId: opts.userId ?? 0,
    active: true,
    conditions: compiledCondition
      ? [{ id: null, compiledExpression: compiledCondition, conditionSensors }]
      : [],
    actions: actionActuators.length
      ? [{ id: null, compiledExpression: compiledAction, actionActuators }]
      : [],
    tags: scenarioTags,
  };
}

// ============================================================
// Reverse compiler (Scenario -> Graph)
// ============================================================

interface ParseToken {
  type: 'num' | 'var' | 'op' | 'lparen' | 'rparen' | 'comma' | 'keyword' | 'string';
  value: string;
}

function tokenize(expr: string): ParseToken[] {
  const tokens: ParseToken[] = [];
  let i = 0;
  while (i < expr.length) {
    const c = expr[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '(') { tokens.push({ type: 'lparen', value: '(' }); i++; continue; }
    if (c === ')') { tokens.push({ type: 'rparen', value: ')' }); i++; continue; }
    if (c === ',') { tokens.push({ type: 'comma', value: ',' }); i++; continue; }

    if (c === '"') {
      let j = i + 1;
      let value = '';
      let closed = false;
      while (j < expr.length) {
        if (expr[j] === '\\' && j + 1 < expr.length) {
          const next = expr[j + 1];
          switch (next) {
            case 'n': value += '\n'; break;
            case 't': value += '\t'; break;
            case 'r': value += '\r'; break;
            case '"': value += '"';  break;
            case '\\': value += '\\'; break;
            default:  value += next;
          }
          j += 2;
          continue;
        }
        if (expr[j] === '"') { closed = true; j++; break; }
        value += expr[j++];
      }
      if (closed) {
        tokens.push({ type: 'string', value });
        i = j; continue;
      }
      // незакрытая строка — пропускаем кавычку и идём дальше
    }

    const two = expr.substring(i, i + 2);
    if (two === '>=' || two === '<=' || two === '!=') {
      tokens.push({ type: 'op', value: two }); i += 2; continue;
    }
    if ('+-*/<>=!'.includes(c)) { tokens.push({ type: 'op', value: c }); i++; continue; }

    if (c === 'v' && i + 1 < expr.length && /\d/.test(expr[i + 1])) {
      let j = i + 1;
      while (j < expr.length && /\d/.test(expr[j])) j++;
      tokens.push({ type: 'var', value: expr.substring(i, j) });
      i = j; continue;
    }
    if (/\d/.test(c) || (c === '.' && i + 1 < expr.length && /\d/.test(expr[i + 1]))) {
      let j = i; let hasDot = false;
      while (j < expr.length) {
        if (/\d/.test(expr[j])) { j++; continue; }
        if (expr[j] === '.' && !hasDot) { hasDot = true; j++; continue; }
        break;
      }
      tokens.push({ type: 'num', value: expr.substring(i, j) });
      i = j; continue;
    }
    if (/[A-Z]/.test(c)) {
      let j = i;
      while (j < expr.length && /[A-Z]/.test(expr[j])) j++;
      tokens.push({ type: 'keyword', value: expr.substring(i, j) });
      i = j; continue;
    }
    i++;
  }
  return tokens;
}

function parseExprToGraph(
    expr: string,
    nodes: GraphNode[],
    edges: Edge[],
    sensorNodeIds: Map<number, string>
): string | null {
  const tokens = tokenize(expr);
  if (tokens.length === 0) return null;

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const expect = (type: string) => {
    const t = next();
    if (!t || t.type !== type) throw new Error(`Expected ${type}`);
    return t;
  };

  function makeOpNode(opType: OperationType, argIds: (string | null)[]): string | null {
    const def = OPERATIONS.find(o => o.type === opType);
    if (!def) return null;
    const nodeId = nextId();
    nodes.push({ kind: 'operation', id: nodeId, operation: def, x: 0, y: 0 });
    argIds.forEach((argId, i) => {
      if (argId) edges.push({ id: nextId(), from: argId, to: nodeId, inputIndex: i });
    });
    return nodeId;
  }

  function parseFactor(): string | null {
    const t = peek();
    if (!t) return null;

    if (t.type === 'keyword' && t.value === 'IF') {
      next();
      expect('lparen');
      const cond = parseExpr();
      expect('comma');
      const thenB = parseExpr();
      expect('comma');
      const elseB = parseExpr();
      expect('rparen');
      return makeOpNode('IF', [cond, thenB, elseB]);
    }
    if (t.type === 'lparen') {
      next();
      const e = parseExpr();
      expect('rparen');
      return e;
    }
    if (t.type === 'var') {
      next();
      const num = parseInt(t.value.substring(1));
      return sensorNodeIds.get(num) || null;
    }
    if (t.type === 'string') {
      next();
      const nodeId = nextId();
      nodes.push({ kind: 'text', id: nodeId, value: t.value, x: 0, y: 0 });
      return nodeId;
    }
    if (t.type === 'num') {
      next();
      const nodeId = nextId();
      nodes.push({ kind: 'const', id: nodeId, value: parseFloat(t.value), raw: t.value, x: 0, y: 0 });
      return nodeId;
    }
    return null;
  }

  function parseTerm(): string | null {
    let left = parseFactor();
    while (peek()?.type === 'op' && ['*', '/'].includes(peek()!.value)) {
      const op = next().value;
      left = makeOpNode(op === '*' ? 'MULTIPLY' : 'DIVIDE', [left, parseFactor()]);
    }
    return left;
  }
  function parseArith(): string | null {
    let left = parseTerm();
    while (peek()?.type === 'op' && ['+', '-'].includes(peek()!.value)) {
      const op = next().value;
      left = makeOpNode(op === '+' ? 'ADD' : 'SUBTRACT', [left, parseTerm()]);
    }
    return left;
  }
  function parseCompare(): string | null {
    const left = parseArith();
    const t = peek();
    if (t?.type === 'op' && ['>', '<', '>=', '<=', '=', '!='].includes(t.value)) {
      next();
      const map: Record<string, OperationType> = {
        '>': 'GT', '<': 'LT', '>=': 'GTE', '<=': 'LTE', '=': 'EQ', '!=': 'NEQ',
      };
      return makeOpNode(map[t.value], [left, parseArith()]);
    }
    return left;
  }
  function parseNot(): string | null {
    if (peek()?.type === 'keyword' && peek()?.value === 'NOT') {
      next();
      return makeOpNode('NOT', [parseNot()]);
    }
    return parseCompare();
  }
  function parseAnd(): string | null {
    let left = parseNot();
    while (peek()?.type === 'keyword' && peek()?.value === 'AND') {
      next();
      left = makeOpNode('AND', [left, parseNot()]);
    }
    return left;
  }
  function parseOr(): string | null {
    let left = parseAnd();
    while (peek()?.type === 'keyword' && peek()?.value === 'OR') {
      next();
      left = makeOpNode('OR', [left, parseAnd()]);
    }
    return left;
  }
  function parseExpr(): string | null { return parseOr(); }

  try { return parseExpr(); } catch (e) { console.error('Parse error:', e); return null; }
}

function parseActionExpr(expr: string): Map<number, any> {
  const result = new Map<number, any>();
  if (!expr || !expr.trim()) return result;
  const trimmed = expr.trim();

  // --- Новый формат: {"1":[...],"2":[...]} ---
  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed);
      console.log("PARSED: ", obj);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        for (const [k, v] of Object.entries(obj)) {
          const num = parseInt(k, 10);
          if (!isNaN(num)) result.set(num, v);
        }
        return result;
      }
    } catch (e) {
      console.error('Failed to parse action JSON:', e);
    }
    return result;
  }

  // --- Legacy fallback: "1:val 2:val" ---
  let i = 0, parenDepth = 0, bracketDepth = 0, inString = false;
  let currentNum: number | null = null;
  let currentStart = -1;
  const flush = (endIdx: number) => {
    if (currentNum !== null && currentStart >= 0) {
      result.set(currentNum, expr.substring(currentStart, endIdx).trim());
    }
  };
  while (i < expr.length) {
    const c = expr[i];
    if (inString) {
      if (c === '\\') { i += 2; continue; }
      if (c === '"') inString = false;
      i++; continue;
    }
    if (c === '"') { inString = true; i++; continue; }
    if (parenDepth === 0 && bracketDepth === 0 && /\d/.test(c)) {
      let j = i;
      while (j < expr.length && /\d/.test(expr[j])) j++;
      if (expr[j] === ':') {
        flush(i);
        currentNum = parseInt(expr.substring(i, j), 10);
        currentStart = j + 1;
        i = j + 1;
        continue;
      }
    }
    if (c === '(') parenDepth++;
    else if (c === ')') parenDepth--;
    else if (c === '[') bracketDepth++;
    else if (c === ']') bracketDepth--;
    i++;
  }
  flush(expr.length);
  return result;
}

function isCleanExpression(s: string): boolean {
  const tokens = tokenize(s);
  if (tokens.length === 0) return false;
  let reconstructed = '';
  for (const tk of tokens) {
    reconstructed += tk.type === 'string' ? JSON.stringify(tk.value) : tk.value;
  }
  const sNoWs = s.replace(/\s+/g, '');
  return reconstructed === sNoWs;
}

function autoLayout(nodes: GraphNode[], edges: Edge[]): void {
  if (nodes.length === 0) return;
  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();
  nodes.forEach(n => { incoming.set(n.id, []); outgoing.set(n.id, []); });
  edges.forEach(e => {
    incoming.get(e.to)?.push(e.from);
    outgoing.get(e.from)?.push(e.to);
  });

  const depth = new Map<string, number>();
  const queue: string[] = [];
  nodes.forEach(n => {
    if ((incoming.get(n.id) || []).length === 0) {
      depth.set(n.id, 0);
      queue.push(n.id);
    }
  });
  while (queue.length > 0) {
    const id = queue.shift()!;
    const d = depth.get(id)!;
    (outgoing.get(id) || []).forEach(nid => {
      const ex = depth.get(nid);
      if (ex === undefined || ex < d + 1) {
        depth.set(nid, d + 1);
        queue.push(nid);
      }
    });
  }
  nodes.forEach(n => { if (!depth.has(n.id)) depth.set(n.id, 0); });

  const byDepth = new Map<number, GraphNode[]>();
  nodes.forEach(n => {
    const d = depth.get(n.id)!;
    if (!byDepth.has(d)) byDepth.set(d, []);
    byDepth.get(d)!.push(n);
  });

  const xGap = 240, yGap = 140;
  byDepth.forEach((group, d) => {
    group.forEach((n, i) => { n.x = 50 + d * xGap; n.y = 50 + i * yGap; });
  });
}

export function graphFromScenario(
    scenario: Scenario,
    sensors: Sensor[],
    actuators: Actuator[]
): { nodes: GraphNode[]; edges: Edge[] } {
  const nodes: GraphNode[] = [];
  const edges: Edge[] = [];
  if (!scenario) return { nodes, edges };

  const sensorMap = new Map((sensors || []).map(s => [s.id, s]));
  const actuatorMap = new Map((actuators || []).map(a => [a.id, a]));

  const sensorNodeIds = new Map<number, string>();
  const conditionSensors = scenario.conditions?.[0]?.conditionSensors || [];
  conditionSensors.forEach(cs => {
    const sensor = sensorMap.get(cs.id) || cs.sensor;
    if (!sensor) return;
    const nodeId = nextId();
    sensorNodeIds.set(cs.num, nodeId);
    nodes.push({ kind: 'sensor', id: nodeId, sensor, x: 0, y: 0 });
  });

  let conditionRootId: string | null = null;
  const condExpr = scenario.conditions?.[0]?.compiledExpression || '';
  if (condExpr) {
    conditionRootId = parseExprToGraph(condExpr, nodes, edges, sensorNodeIds);
  }

  const actionExpr = scenario.actions?.[0]?.compiledExpression || '';
  const actionMap = parseActionExpr(actionExpr);
  console.log(actionMap);
  const actionActuators = scenario.actions?.[0]?.actionActuators || [];

  actionActuators.forEach(aa => {
    const actuator = actuatorMap.get(aa.actuator?.id) || aa.actuator;
    if (!actuator) return;
    const nodeId = nextId();
    nodes.push({ kind: 'actuator', id: nodeId, actuator, x: 0, y: 0 });

    if (conditionRootId) {
      edges.push({ id: nextId(), from: conditionRootId, to: nodeId, inputIndex: 0 });
    }

    const valValue = actionMap.get(aa.num);
    if (valValue === undefined || valValue === 'NULL') return;

    // --- Массив => command node ---
    if (Array.isArray(valValue)) {
      const cmdNodeId = nextId();
      nodes.push({ kind: 'command', id: cmdNodeId, inputs: valValue.length, x: 0, y: 0 });
      edges.push({ id: nextId(), from: cmdNodeId, to: nodeId, inputIndex: 1 });

      valValue.forEach((argVal, idx) => {
        const exprStr = String(argVal).trim();
        let argNodeId: string | null = null;
        if (/^-?\d+(\.\d+)?$/.test(exprStr)) {
          const cid = nextId();
          nodes.push({ kind: 'const', id: cid, value: parseFloat(exprStr), raw: exprStr, x: 0, y: 0 });
          argNodeId = cid;
        } else if (isCleanExpression(exprStr)) {
          try {
            argNodeId = parseExprToGraph(exprStr, nodes, edges, sensorNodeIds);
          } catch { argNodeId = null; }
        }
        if (!argNodeId) {
          const tid = nextId();
          const unquotedStr = exprStr.replace(/^["']|["']$/g, '')
          nodes.push({ kind: 'text', id: tid, value: unquotedStr, x: 0, y: 0 });
          argNodeId = tid;
        }
        edges.push({ id: nextId(), from: argNodeId, to: cmdNodeId, inputIndex: idx });
      });
      return;
    }

    // --- Число => const node напрямую ---
    if (typeof valValue === 'number') {
      const cid = nextId();
      nodes.push({ kind: 'const', id: cid, value: valValue, raw: String(valValue), x: 0, y: 0 });
      edges.push({ id: nextId(), from: cid, to: nodeId, inputIndex: 1 });
      return;
    }

    // --- Строка => const / выражение / text ---
    if (typeof valValue === 'string') {
      const exprStr = valValue.trim();

      if (/^-?\d+(\.\d+)?$/.test(exprStr)) {
        const cid = nextId();
        nodes.push({ kind: 'const', id: cid, value: parseFloat(exprStr), raw: exprStr, x: 0, y: 0 });
        edges.push({ id: nextId(), from: cid, to: nodeId, inputIndex: 1 });
        return;
      }

      if (isCleanExpression(exprStr)) {
        let valRootId: string | null = null;
        try { valRootId = parseExprToGraph(exprStr, nodes, edges, sensorNodeIds); }
        catch { valRootId = null; }
        if (valRootId) {
          edges.push({ id: nextId(), from: valRootId, to: nodeId, inputIndex: 1 });
          return;
        }
      }

      // Фолбэк: text-нода (например "cmd1" или произвольная строка)
      const tid = nextId();
      nodes.push({ kind: 'text', id: tid, value: exprStr, x: 0, y: 0 });
      edges.push({ id: nextId(), from: tid, to: nodeId, inputIndex: 1 });
    }
  });

  autoLayout(nodes, edges);
  return { nodes, edges };
}

// ============================================================
// Component
// ============================================================
interface FlowBuilderProps {
  sensors?: Sensor[];
  actuators?: Actuator[];
  onScenarioChange?: (scenario: Scenario) => void;
  scenarioMeta?: SerializeOptions;
  initialScenario?: Scenario;
}

const DEFAULT_SENSORS: Sensor[] = [];
const DEFAULT_ACTUATORS: Actuator[] = [];

export default function FlowBuilder({
  sensors = DEFAULT_SENSORS,
  actuators = DEFAULT_ACTUATORS,
  onScenarioChange,
  scenarioMeta,
  initialScenario,
}: FlowBuilderProps) {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [connecting, setConnecting] = useState<{ from: string; mouseX: number; mouseY: number } | null>(null);
  const [newNumber, setNewNumber] = useState('0');
  const [newText, setNewText] = useState('');
  const canvasRef = useRef<HTMLDivElement>(null);

  // Фильтр и теги
  const [filterTag, setFilterTag] = useState<string>('');
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [scenarioTags, setScenarioTags] = useState<Tag[]>([]);

  // Сохранение
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const [name, setName] = useState<string>(
      () => initialScenario?.name ?? scenarioMeta?.name ?? 'Без названия'
  );

  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    if (!initialScenario) { initializedRef.current = true; return; }
    const { nodes: n, edges: e } = graphFromScenario(initialScenario, sensors, actuators);
    setNodes(n);
    setEdges(e);
    if (initialScenario.tags) setScenarioTags(initialScenario.tags);
    initializedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetch('/api/tags', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(data => setAvailableTags(Array.isArray(data) ? data : []))
      .catch(() => setAvailableTags([]));
  }, []);

  const filteredSensors = sensors.filter(s => 
    !filterTag || s.tags?.some(t => `${t.tagClass}:${t.name}` === filterTag)
  );
  const filteredActuators = actuators.filter(a => 
    !filterTag || a.tags?.some(t => `${t.tagClass}:${t.name}` === filterTag)
  );

  const getNode = useCallback((id: string) => nodes.find((n) => n.id === id), [nodes]);

  const addNode = (type: 'sensor' | 'actuator' | 'operation' | 'const' | 'text' | 'command',
                   payload: any, x: number, y: number) => {
    if (type === 'sensor') setNodes((p) => [...p, { kind: 'sensor', id: nextId(), sensor: payload, x, y }]);
    else if (type === 'actuator') setNodes((p) => [...p, { kind: 'actuator', id: nextId(), actuator: payload, x, y }]);
    else if (type === 'const') {
      const raw = typeof payload === 'string' ? payload : String(payload);
      const num = parseFloat(raw);
      setNodes((p) => [...p, { kind: 'const', id: nextId(), value: isNaN(num) ? 0 : num, raw, x, y }]);
    } else if (type === 'command') {
      setNodes((p) => [...p, { kind: 'command', id: nextId(), inputs: 1, x, y }]);
    } else if (type === 'text') {
      setNodes((p) => [...p, { kind: 'text', id: nextId(), value: String(payload), x, y }]);
    } else setNodes((p) => [...p, { kind: 'operation', id: nextId(), operation: payload, x, y }]);
  };

  const addCommandInput = (id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node || node.kind !== 'command' || node.inputs >= MAX_COMMAND_INPUTS) return;
    setNodes(p => p.map(n =>
        n.id === id && n.kind === 'command' ? { ...n, inputs: n.inputs + 1 } : n));
  };

  const removeCommandInput = (id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node || node.kind !== 'command' || node.inputs <= MIN_COMMAND_INPUTS) return;
    const newInputs = node.inputs - 1;
    setNodes(p => p.map(n =>
        n.id === id && n.kind === 'command' ? { ...n, inputs: newInputs } : n));
    // удаляем рёбра, указывающие на удалённый вход
    setEdges(p => p.filter(e => !(e.to === id && e.inputIndex >= newInputs)));
  };

  const addNumberNode = () => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    addNode('const', newNumber,
      rect.width / 2 - 80 + canvas.scrollLeft,
      rect.height / 2 - 30 + canvas.scrollTop);
  };

  const addTextNode = () => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    addNode('text', newText || 'text',
      rect.width / 2 - 80 + canvas.scrollLeft,
      rect.height / 2 + 30 + canvas.scrollTop);
  };

  const onPaletteDragStart = (e: React.DragEvent, type: string, payload: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type, payload }));
  };
  const onCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    const data = JSON.parse(raw);
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    addNode(
      data.type,
      data.payload,
      e.clientX - rect.left + canvas.scrollLeft - 80,
      e.clientY - rect.top + canvas.scrollTop - 30
    );
  };
  const onCanvasDragOver = (e: React.DragEvent) => e.preventDefault();

  const onNodeMouseDown = (e: React.MouseEvent, node: GraphNode) => {
    e.stopPropagation();
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left + canvas.scrollLeft;
    const y = e.clientY - rect.top + canvas.scrollTop;
    setDragging({ id: node.id, offsetX: x - node.x, offsetY: y - node.y });
  };

  const onCanvasMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left + canvas.scrollLeft;
    const my = e.clientY - rect.top + canvas.scrollTop;
    if (dragging) {
      setNodes((p) => p.map((n) => n.id === dragging.id
        ? { ...n, x: Math.max(0, mx - dragging.offsetX), y: Math.max(0, my - dragging.offsetY) } : n));
    }
    if (connecting) setConnecting({ ...connecting, mouseX: mx, mouseY: my });
  };
  const onCanvasMouseUp = () => { setDragging(null); if (connecting) setConnecting(null); };

  const outputPos = (n: GraphNode) => ({ x: n.x + 160, y: n.y + 30 });
  
  const inputPos = (n: GraphNode, i: number) => {
    if (n.kind === 'actuator') {
      return { x: n.x, y: n.y + (i === 0 ? 25 : 55) };
    }
    if (n.kind === 'command') {
      return { x: n.x, y: n.y + COMMAND_INPUT_TOP + i * COMMAND_INPUT_SPACING };
    }
    const total = n.kind === 'operation' ? n.operation.inputs : 1;
    const spacing = 60 / (total + 1);
    return { x: n.x, y: n.y + 15 + spacing * (i + 1) };
  };

  const startConnect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    setConnecting({
      from: id,
      mouseX: e.clientX - rect.left + canvas.scrollLeft,
      mouseY: e.clientY - rect.top + canvas.scrollTop,
    });
  };
  const finishConnect = (e: React.MouseEvent, id: string, idx: number) => {
    e.stopPropagation();
    if (!connecting) return;
    if (connecting.from === id) { setConnecting(null); return; }
    setEdges((p) => [
      ...p.filter((ed) => !(ed.to === id && ed.inputIndex === idx)),
      { id: nextId(), from: connecting.from, to: id, inputIndex: idx },
    ]);
    setConnecting(null);
  };

  const deleteNode = (id: string) => {
    setNodes((p) => p.filter((n) => n.id !== id));
    setEdges((p) => p.filter((e) => e.from !== id && e.to !== id));
  };
  const deleteEdge = (id: string) => setEdges((p) => p.filter((e) => e.id !== id));

  const updateConstValue = (id: string, raw: string) => {
    const v = parseFloat(raw);
    setNodes((p) => p.map((n) => n.id === id && n.kind === 'const'
      ? { ...n, raw, value: isNaN(v) ? 0 : v } : n));
  };

  const updateTextValue = (id: string, val: string) => {
    setNodes((p) => p.map((n) => n.id === id && n.kind === 'text' ? { ...n, value: val } : n));
  };

  const scenario = useMemo(
    () => graphToScenario(
        nodes, edges,
        { ...scenarioMeta, name },
        scenarioTags,
        initialScenario
    ),
    [nodes, edges, scenarioMeta, scenarioTags, name]
  );
  console.log(scenario);

  // Размер внутреннего полотна, чтобы скролл мог доехать до любой ноды
  const canvasSize = useMemo(() => {
    const padding = 200;
    let maxX = 1200;
    let maxY = 800;
    for (const n of nodes) {
      const w = n.kind === 'command' ? 200 : 180;
      const h = n.kind === 'command' ? 80 + n.inputs * COMMAND_INPUT_SPACING : 120;
      if (n.x + w + padding > maxX) maxX = n.x + w + padding;
      if (n.y + h + padding > maxY) maxY = n.y + h + padding;
    }
    return { width: maxX, height: maxY };
  }, [nodes]);

  useEffect(() => {
    onScenarioChange?.(scenario);
  }, [scenario, onScenarioChange]);

  const edgePath = (from: string, to: string, idx: number) => {
    const f = getNode(from); const t = getNode(to);
    if (!f || !t) return '';
    const p1 = outputPos(f); const p2 = inputPos(t, idx);
    const dx = Math.abs(p2.x - p1.x) / 2;
    return `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${p2.x - dx} ${p2.y}, ${p2.x} ${p2.y}`;
  };

  const saveScenario = async () => {
    if (!name.trim()) {
      setSaveError('Введите название сценария');
      return;
    }

    if (scenario.conditions.length === 0) {
      setSaveError('Добавьте хотя бы одно условие');
      return;
    }
    if (scenario.actions.length === 0) {
      setSaveError('Добавьте хотя бы один актуатор');
      return;
    }

    setSaving(true); setSaveError(null); setSaveSuccess(null);
    try {
      const uri = initialScenario ? '/api/scenarios/update' : '/api/scenarios/create';
      const res = await fetch(uri, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(scenario),
      });
      if (!res.ok) throw new Error(await res.text() || 'Ошибка сохранения');
      setSaveSuccess('Сценарий успешно сохранен!');
      onScenarioChange?.(scenario);
    } catch (e: any) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const mapCategory = (category) => {
    switch (category) {
      case 'math':
        return 'МАТЕМАТИКА'
      case 'compare':
        return 'СРАВНЕНИЕ'
      case 'logic':
        return 'ЛОГИКА'
      case 'control':
        return 'УПРАВЛЕНИЕ'
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div className="flow-builder" style={{ flex: 1 }}>
        
        {/* ===== Left palette ===== */}
        <div className="palette">
          <div className="palette-section" style={{ marginBottom: 16 }}>
            <h3>🏷️ Фильтр по тегу</h3>
            <select 
              value={filterTag} 
              onChange={e => setFilterTag(e.target.value)}
              style={{ width: '100%', padding: 8, background: '#0f1117', border: '1px solid #2a2f3e', color: '#fff', borderRadius: 6 }}
            >
              <option value="">Все устройства</option>
              {availableTags.map(t => (
                <option key={t.id} value={`${t.tagClass}:${t.name}`}>{t.tagClass}:{t.name}</option>
              ))}
            </select>
          </div>

          <div className="palette-section">
            <h3>📡 Сенсоры</h3>
            <div className="palette-list">
              {filteredSensors.map((s) => (
                <div key={s.id} className="palette-item sensor-item" draggable
                     onDragStart={(e) => onPaletteDragStart(e, 'sensor', s)}>
                  <span className={`dot ${s.online ? 'online' : 'offline'}`} />
                  <div className="item-info">
                    <div className="item-name">{s.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="palette-section">
            <h3>⚙️ Актуаторы</h3>
            <div className="palette-list">
              {filteredActuators.map((a) => (
                <div key={a.id} className="palette-item actuator-item" draggable
                     onDragStart={(e) => onPaletteDragStart(e, 'actuator', a)}>
                  <span className={`dot ${a.online ? 'online' : 'offline'}`} />
                  <div className="item-info">
                    <div className="item-name">{a.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="palette-section">
            <h3>🔢 Значения</h3>
            <div className="palette-list">
              <div className="num-add">
                <input type="number" step="any" value={newNumber}
                       onChange={(e) => setNewNumber(e.target.value)}
                       className="num-input" placeholder="Число" />
                <button onClick={addNumberNode} className="num-add-btn">+</button>
              </div>
              <div className="num-add">
                <input type="text" value={newText}
                       onChange={(e) => setNewText(e.target.value)}
                       className="num-input" placeholder="Текст" />
                <button onClick={addTextNode} className="num-add-btn">+</button>
              </div>
              <div className="palette-item const-item" draggable
                   onDragStart={(e) => onPaletteDragStart(e, 'const', '0')}>
                <div className="item-info">
                  <div className="item-name">Число</div>
                </div>
              </div>
              <div className="palette-item" draggable
                   onDragStart={(e) => onPaletteDragStart(e, 'text', 'text')}
                   style={{ borderLeft: '3px solid #facc15' }}>
                <div className="item-info">
                  <div className="item-name">Текст</div>
                </div>
              </div>
            </div>
          </div>

          <div className="palette-section">
            <h3>⚡ Комманды</h3>
            <div className="palette-list">
              <div className="palette-item command-item" draggable
                   onDragStart={(e) => onPaletteDragStart(e, 'command', {})}>
                <div className="item-info">
                  <div className="item-name">Комманда</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Canvas ===== */}
        <div ref={canvasRef} className="canvas"
             onDragOver={onCanvasDragOver} onDrop={onCanvasDrop}
             onMouseMove={onCanvasMouseMove} onMouseUp={onCanvasMouseUp}
             onMouseLeave={onCanvasMouseUp}>
          <div className="canvas-inner" style={{ width: canvasSize.width, height: canvasSize.height }}>
            <svg className="edges">
              {edges.map((e) => (
                <path key={e.id} d={edgePath(e.from, e.to, e.inputIndex)}
                      className="edge-path" onClick={() => deleteEdge(e.id)} />
              ))}
              {connecting && (() => {
                const f = getNode(connecting.from);
                if (!f) return null;
                const p1 = outputPos(f);
                const dx = Math.abs(connecting.mouseX - p1.x) / 2;
                return <path d={`M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${connecting.mouseX - dx} ${connecting.mouseY}, ${connecting.mouseX} ${connecting.mouseY}`} className="edge-path preview" />;
              })()}
            </svg>

            {nodes.map((n) => {
              if (n.kind === 'sensor') return (
                <div key={n.id} className="node sensor-node" style={{ left: n.x, top: n.y }}
                     onMouseDown={(e) => onNodeMouseDown(e, n)}>
                  <div className="node-header">
                    <span className="badge">СЕНСОР</span>
                    <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                  </div>
                  <div className="node-title">{n.sensor.name}</div>
                  <div className="node-body"><span>value = {n.sensor.value ?? 'null'}</span></div>
                  <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
                </div>
              );

              if (n.kind === 'actuator') {
                return (
                  <div key={n.id} className="node actuator-node" style={{ left: n.x, top: n.y, height: 80 }}
                       onMouseDown={(e) => onNodeMouseDown(e, n)}>
                    <div className="node-header">
                      <span className="badge">АКТУАТОР</span>
                      <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                    </div>
                    <div className="node-title">{n.actuator.name}</div>
                    
                    {/* Текст подсказки, что сюда нужно подать значение */}
                    <div className="node-body" style={{ fontSize: 10, color: '#8b93a7', marginTop: 4 }}>
                      value input (in1)
                    </div>
                    
                    {/* Два входа: 0 для условия, 1 для значения */}
                    <div className="port input" style={{ top: 25 }} 
                         onMouseUp={(e) => finishConnect(e, n.id, 0)} title="Условие" />
                    <div className="port input" style={{ top: 55 }} 
                         onMouseUp={(e) => finishConnect(e, n.id, 1)} title="Значение" />
                  </div>
                );
              }

              if (n.kind === 'const') return (
                <div key={n.id} className="node const-node" style={{ left: n.x, top: n.y }}
                     onMouseDown={(e) => onNodeMouseDown(e, n)}>
                  <div className="node-header">
                    <span className="badge">ЧИСЛО</span>
                    <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                  </div>
                  <div className="node-body">
                    <input type="number" step="any" className="const-input" value={n.raw}
                           onChange={(e) => updateConstValue(n.id, e.target.value)}
                           onMouseDown={(e) => e.stopPropagation()} />
                  </div>
                  <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
                </div>
              );

              if (n.kind === 'text') return (
                <div key={n.id} className="node const-node" style={{ left: n.x, top: n.y }}
                     onMouseDown={(e) => onNodeMouseDown(e, n)}>
                  <div className="node-header">
                    <span className="badge">ТЕКСТ</span>
                    <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                  </div>
                  <div className="node-body">
                    <input type="text" className="const-input" value={n.value}
                           onChange={(e) => updateTextValue(n.id, e.target.value)}
                           onMouseDown={(e) => e.stopPropagation()} />
                  </div>
                  <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
                </div>
              );

              if (n.kind === 'command') {
                const nodeHeight = 80 + n.inputs * COMMAND_INPUT_SPACING;
                return (
                    <div key={n.id} className="node command-node"
                         style={{ left: n.x, top: n.y, height: nodeHeight, minWidth: 160 }}
                         onMouseDown={(e) => onNodeMouseDown(e, n)}>
                      <div className="node-header">
                        <span className="badge">КОММАНДА</span>
                        <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                      </div>
                      <div className="node-title">Command</div>

                      {/* Подписи входов */}
                      <div style={{ position: 'absolute', top: COMMAND_INPUT_TOP - 10, left: 12, right: 12 }}>
                        {Array.from({ length: n.inputs }, (_, i) => (
                            <div key={i} style={{
                              height: COMMAND_INPUT_SPACING,
                              display: 'flex', alignItems: 'center',
                              fontSize: 11,
                              color: i === 0 ? '#f472b6' : '#8b93a7',
                            }}>
                              {i === 0 ? 'cmd' : `arg${i}`}
                            </div>
                        ))}
                      </div>

                      {/* Входные порты */}
                      {Array.from({ length: n.inputs }, (_, i) => (
                          <div key={i} className="port input"
                               style={{ top: COMMAND_INPUT_TOP + i * COMMAND_INPUT_SPACING }}
                               onMouseUp={(e) => finishConnect(e, n.id, i)} />
                      ))}

                      {/* Кнопки + / − */}
                      <div style={{ position: 'absolute', bottom: 6, right: 6, display: 'flex', gap: 4 }}>
                        <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); removeCommandInput(n.id); }}
                            disabled={n.inputs <= MIN_COMMAND_INPUTS}
                            title="Убрать аргумент"
                            style={{
                              width: 22, height: 22, fontSize: 14, lineHeight: 1,
                              background: n.inputs <= MIN_COMMAND_INPUTS ? '#2a2f3e' : '#4b5563',
                              color: '#fff', border: 'none', borderRadius: 3,
                              cursor: n.inputs <= MIN_COMMAND_INPUTS ? 'not-allowed' : 'pointer',
                            }}>−</button>
                        <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); addCommandInput(n.id); }}
                            disabled={n.inputs >= MAX_COMMAND_INPUTS}
                            title="Добавить аргумент"
                            style={{
                              width: 22, height: 22, fontSize: 14, lineHeight: 1,
                              background: n.inputs >= MAX_COMMAND_INPUTS ? '#2a2f3e' : '#4b5563',
                              color: '#fff', border: 'none', borderRadius: 3,
                              cursor: n.inputs >= MAX_COMMAND_INPUTS ? 'not-allowed' : 'pointer',
                            }}>+</button>
                      </div>

                      {/* Выходной порт */}
                      <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
                    </div>
                );
              }

              return (
                <div key={n.id} className={`node operation-node cat-${n.operation.category}`}
                     style={{ left: n.x, top: n.y }} onMouseDown={(e) => onNodeMouseDown(e, n)}>
                  <div className="node-header">
                    <span className="badge">{mapCategory(n.operation.category)}</span>
                    <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                  </div>
                  <div className="node-title">{n.operation.label}</div>
                  <div className="node-body">
                    {Array.from({ length: n.operation.inputs }, (_, i) => (
                      <div key={i} className="input-row">in{i}</div>
                    ))}
                  </div>
                  {Array.from({ length: n.operation.inputs }, (_, i) => (
                    <div key={i} className="port input multi"
                         style={{ top: 30 + (60 / (n.operation.inputs + 1)) * (i + 1) }}
                         onMouseUp={(e) => finishConnect(e, n.id, i)} />
                  ))}
                  <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
                </div>
              );
            })}
          </div>
        </div>

        {/* ===== Right palette ===== */}
        <div className="palette">
          <div className="palette-section">
            <h3>🧠 Операции</h3>
            <div className="palette-list">
              {OPERATIONS.map((op) => (
                <div key={op.type} className={`palette-item op-item cat-${op.category}`} draggable
                     onDragStart={(e) => onPaletteDragStart(e, 'operation', op)}>
                  <div className="item-info">
                    <div className="item-name">{op.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="palette-section">
            <h3>🏷️ Теги сценария</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {scenarioTags.map((t, i) => (
                <span key={i} style={{ background: '#1e2a44', border: '1px solid #3a4257', padding: '4px 10px', borderRadius: 12, fontSize: 12, color: '#e6e9ef', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {t.tagClass}:{t.name}
                  <button onClick={() => setScenarioTags(prev => prev.filter((_, idx) => idx !== i))} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer' }}>×</button>
                </span>
              ))}
              {scenarioTags.length === 0 && <span style={{ color: '#666', fontSize: 12 }}>Нет тегов</span>}
            </div>
            <select 
              onChange={e => {
                const tag = availableTags.find(t => `${t.tagClass}:${t.name}` === e.target.value);
                if (tag && !scenarioTags.some(st => st.id === tag.id)) {
                  setScenarioTags(prev => [...prev, tag]);
                }
                e.target.value = '';
              }}
              style={{ width: '100%', padding: 8, background: '#0f1117', border: '1px solid #2a2f3e', color: '#fff', borderRadius: 6 }}
            >
              <option value="">+ Добавить тег</option>
              {availableTags.map(t => (
                <option key={t.id} value={`${t.tagClass}:${t.name}`}>{t.tagClass}:{t.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ===== Нижняя панель с именем и кнопкой сохранения ===== */}
      <div style={{
        padding: '16px 24px', background: '#161922', borderTop: '1px solid #2a2f3e',
        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap'
      }}>
        {/* ⬇️ НОВОЕ — поле имени */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ color: '#8b93a7', fontSize: 14, whiteSpace: 'nowrap' }}>
            Название:
          </label>
          <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введите название сценария"
              style={{
                padding: '10px 14px',
                background: '#0f1117',
                border: '1px solid #2a2f3e',
                color: '#fff',
                borderRadius: 6,
                fontSize: 14,
                minWidth: 280,
                outline: 'none'
              }}
          />
        </div>

        <button
            onClick={saveScenario}
            disabled={saving}
            style={{
              padding: '12px 32px', background: '#4ade80', color: '#0f1117',
              border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px',
              cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1
            }}
        >
          {saving ? 'Сохранение...' : '💾 Сохранить сценарий'}
        </button>
        {saveError && <div style={{ color: '#ef4444', fontSize: 14 }}>{saveError}</div>}
        {saveSuccess && <div style={{ color: '#4ade80', fontSize: 14 }}>{saveSuccess}</div>}
      </div>
    </div>
  );
}