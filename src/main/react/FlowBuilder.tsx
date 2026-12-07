import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';


export interface Sensor {
  id: number; name: string; jwt: string; mqttTopic: string;
  houseId: number; value: number | null; storesLog: boolean; online: boolean;
}
export interface Actuator {
  id: number; name: string; jwt: string; mqttTopic: string;
  houseId: number; online: boolean;
}

export interface ConditionSensor { id: number; sensor: Sensor; num: number; }
export interface ActionActuator  { id: number; actuator: Actuator; num: number; }

export interface ScenarioCondition {
  id: number;
  compiledExpression: string;
  conditionSensors: ConditionSensor[];
}
export interface ScenarioAction {
  id: number;
  compiledExpression: string;
  actionActuators: ActionActuator[];
}
export interface Scenario {
  id: number;
  name: string;
  descr: string;
  userId: number;
  conditions: ScenarioCondition[];
  actions: ScenarioAction[];
  tags: any[];
}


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
  { type: 'ADD',      label: 'Add (+)',            inputs: 2, outputs: 1, category: 'math' },
  { type: 'SUBTRACT', label: 'Subtract (-)',       inputs: 2, outputs: 1, category: 'math' },
  { type: 'MULTIPLY', label: 'Multiply (×)',       inputs: 2, outputs: 1, category: 'math' },
  { type: 'DIVIDE',   label: 'Divide (÷)',         inputs: 2, outputs: 1, category: 'math' },
  { type: 'GT',       label: 'Greater (>)',        inputs: 2, outputs: 1, category: 'compare' },
  { type: 'LT',       label: 'Less (<)',           inputs: 2, outputs: 1, category: 'compare' },
  { type: 'GTE',      label: 'Greater or eq (>=)', inputs: 2, outputs: 1, category: 'compare' },
  { type: 'LTE',      label: 'Less or eq (<=)',    inputs: 2, outputs: 1, category: 'compare' },
  { type: 'EQ',       label: 'Equals (=)',         inputs: 2, outputs: 1, category: 'compare' },
  { type: 'NEQ',      label: 'Not equals (!=)',    inputs: 2, outputs: 1, category: 'compare' },
  { type: 'AND',      label: 'AND',                inputs: 2, outputs: 1, category: 'logic' },
  { type: 'OR',       label: 'OR',                 inputs: 2, outputs: 1, category: 'logic' },
  { type: 'NOT',      label: 'NOT',                inputs: 1, outputs: 1, category: 'logic' },
  { type: 'IF',       label: 'IF / Else',          inputs: 3, outputs: 1, category: 'control' },
];


export interface SensorNode   { kind: 'sensor';    id: string; sensor: Sensor;             x: number; y: number; }
export interface ActuatorNode { kind: 'actuator';  id: string; actuator: Actuator;         x: number; y: number; }
export interface OperationNode{ kind: 'operation'; id: string; operation: OperationDef;    x: number; y: number; }
export interface ConstNode    { kind: 'const';     id: string; value: number; raw: string; x: number; y: number; }

export type GraphNode = SensorNode | ActuatorNode | OperationNode | ConstNode;
export interface Edge { id: string; from: string; to: string; inputIndex: number; }

let idCounter = 0;
const nextId = () => `n_${Date.now()}_${idCounter++}`;


export interface SerializeOptions {
  scenarioId?: number;
  name?: string;
  descr?: string;
  userId?: number;
}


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
  // Обходим все "корни" (узлы без исходящих) — актуаторы, потом остальные
  const roots = [
    ...nodes.filter((n) => n.kind === 'actuator'),
    ...nodes.filter((n) => n.kind !== 'actuator'),
  ].filter((n) => !edges.some((e) => e.from === n.id));
  for (const n of roots) walk(n.id, new Set());
  // добираем сенсоры, которые почему-то не попали (например, изолированные)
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

function compileConditionExpr(
  nodes: GraphNode[],
  edges: Edge[],
  sensorNum: Map<number, number>
): string {
  const getNode = (id: string) => nodes.find((n) => n.id === id);
  const inEdge = (id: string, idx: number) =>
    edges.find((e) => e.to === id && e.inputIndex === idx);

  const visited = new Set<string>();
  const go = (id: string): string => {
    if (visited.has(id)) return 'NULL';
    visited.add(id);
    const n = getNode(id);
    if (!n) return 'NULL';
    let r = '';
    if (n.kind === 'sensor') {
      const num = sensorNum.get(n.sensor.id);
      r = num === undefined ? 'NULL' : `v${num}`;
    } else if (n.kind === 'const') {
      r = String(n.value);
    } else if (n.kind === 'actuator') {
      r = 'NULL';
    } else {
      const args = Array.from({ length: n.operation.inputs }, (_, i) => {
        const e = inEdge(id, i);
        return e ? go(e.from) : 'NULL';
      });
      switch (n.operation.type) {
        case 'ADD':      r = `(${args[0]} + ${args[1]})`; break;
        case 'SUBTRACT': r = `(${args[0]} - ${args[1]})`; break;
        case 'MULTIPLY': r = `(${args[0]} * ${args[1]})`; break;
        case 'DIVIDE':   r = `(${args[0]} / ${args[1]})`; break;
        case 'GT':  r = `(${args[0]} > ${args[1]})`;  break;
        case 'LT':  r = `(${args[0]} < ${args[1]})`;  break;
        case 'GTE': r = `(${args[0]} >= ${args[1]})`; break;
        case 'LTE': r = `(${args[0]} <= ${args[1]})`; break;
        case 'EQ':  r = `(${args[0]} = ${args[1]})`;  break;
        case 'NEQ': r = `(${args[0]} != ${args[1]})`; break;
        case 'AND': r = `(${args[0]} AND ${args[1]})`; break;
        case 'OR':  r = `(${args[0]} OR ${args[1]})`;  break;
        case 'NOT': r = `(NOT ${args[0]})`;            break;
        case 'IF':  r = `IF(${args[0]}, ${args[1]}, ${args[2]})`; break;
      }
    }
    visited.delete(id);
    return r;
  };

  // Что ведёт в актуаторы — не condition
  const actuatorIds = new Set(nodes.filter((n) => n.kind === 'actuator').map((n) => n.id));
  const reachActuator = new Set<string>();
  const mark = (id: string) => {
    if (reachActuator.has(id)) return;
    reachActuator.add(id);
    for (const e of edges.filter((ed) => ed.to === id)) mark(e.from);
  };
  for (const a of actuatorIds) for (const e of edges.filter((ed) => ed.to === a)) mark(e.from);

  const conditionRoots = nodes.filter(
    (n) => !reachActuator.has(n.id) && !actuatorIds.has(n.id) && edges.some((e) => e.from === n.id)
  );

  const parts = conditionRoots
    .map((r) => go(r.id))
    .filter((s) => s && s !== 'NULL');

  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return parts.map((p) => `(${p})`).join(' AND ');
}

export function graphToScenario(
  nodes: GraphNode[],
  edges: Edge[],
  opts: SerializeOptions = {}
): Scenario {
  const getNode = (id: string) => nodes.find((n) => n.id === id);
  const inEdge = (id: string, idx: number) =>
    edges.find((e) => e.to === id && e.inputIndex === idx);

  // 1. Найти актуаторы, в которые что-то входит
  const actuatorNodes = nodes.filter((n): n is ActuatorNode => n.kind === 'actuator');
  const activeActuators = actuatorNodes.filter(a => edges.some(e => e.to === a.id));

  // 2. Корень условия — узел, который напрямую подаёт в актуатор
  const conditionRoots = new Set<string>();
  for (const a of activeActuators) {
    for (const e of edges.filter(ed => ed.to === a.id)) {
      conditionRoots.add(e.from);
    }
  }

  // 3. Компилятор одного узла
  const sensorNum = buildSensorNumMap(nodes, edges);
  const visited = new Set<string>();

  const compile = (nodeId: string): string => {
    if (visited.has(nodeId)) return '/* cycle */';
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

  // 4. Компилируем все корни
  const conditionExprs = Array.from(conditionRoots)
    .map(id => compile(id))
    .filter(s => s && s !== 'NULL' && s !== '/* cycle */');

  const compiledCondition = conditionExprs.length === 0
    ? ''
    : conditionExprs.length === 1
      ? conditionExprs[0]
      : conditionExprs.map(e => `(${e})`).join(' AND ');

  // 5. Собираем сенсоры
  const conditionSensors: ConditionSensor[] = Array.from(sensorNum.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([sensorId, num]) => {
      const node = nodes.find((n): n is SensorNode => n.kind === 'sensor' && n.sensor.id === sensorId);
      if (!node) return null;
      return { id: node.sensor.id, sensor: node.sensor, num };
    })
    .filter((x): x is ConditionSensor => x !== null);

  // 6. Актуаторы
  const actionActuators: ActionActuator[] = activeActuators.map((a, i) => ({
    id: a.actuator.id,
    actuator: a.actuator,
    num: i,
  }));

  return {
    id: opts.scenarioId ?? 0,
    name: opts.name ?? 'New scenario',
    descr: opts.descr ?? '',
    userId: opts.userId ?? 0,
    conditions: compiledCondition
      ? [{ id: 0, compiledExpression: compiledCondition, conditionSensors }]
      : [],
    actions: actionActuators.length
      ? [{ id: 0, compiledExpression: '', actionActuators }]
      : [],
    tags: [],
  };
}

// ============================================================
// Component
// ============================================================
interface FlowBuilderProps {
  sensors?: Sensor[];
  actuators?: Actuator[];
  onScenarioChange?: (scenario: Scenario) => void;
  scenarioMeta?: SerializeOptions;
}

const DEFAULT_SENSORS: Sensor[] = [
  { id: 1, name: 'Temp Sensor', jwt: '...', mqttTopic: 'home/temp', houseId: 1, value: 22.5, storesLog: true, online: true },
  { id: 2, name: 'Humidity',    jwt: '...', mqttTopic: 'home/hum',  houseId: 1, value: 45,   storesLog: true, online: true },
];
const DEFAULT_ACTUATORS: Actuator[] = [
  { id: 1, name: 'Living Room Light', jwt: '...', mqttTopic: 'home/light1', houseId: 1, online: true },
  { id: 2, name: 'AC Unit',           jwt: '...', mqttTopic: 'home/ac',     houseId: 1, online: true },
];

export default function FlowBuilder({
  sensors = DEFAULT_SENSORS,
  actuators = DEFAULT_ACTUATORS,
  onScenarioChange,
  scenarioMeta,
}: FlowBuilderProps) {


  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const saveScenario = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch('/api/scenarios/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',                 // если JWT в cookie
        // или: headers: { 'Content-Type': 'application/json',
        //                 'Authorization': `Bearer ${token}` }
        body: JSON.stringify(scenario),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`${res.status} ${res.statusText}: ${text}`);
      }

      const created = await res.json();         // предполагаем, что сервер вернул Scenario
      onScenarioChange?.(created);              // или отдельный onSaved(created)
    } catch (e: any) {
      setSaveError(e.message ?? 'Network error');
    } finally {
      setSaving(false);
    }
  };
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [connecting, setConnecting] = useState<{ from: string; mouseX: number; mouseY: number } | null>(null);
  const [newNumber, setNewNumber] = useState('0');
  const canvasRef = useRef<HTMLDivElement>(null);

  const getNode = useCallback((id: string) => nodes.find((n) => n.id === id), [nodes]);

  const addNode = (type: 'sensor' | 'actuator' | 'operation' | 'const', payload: any, x: number, y: number) => {
    if (type === 'sensor') setNodes((p) => [...p, { kind: 'sensor', id: nextId(), sensor: payload, x, y }]);
    else if (type === 'actuator') setNodes((p) => [...p, { kind: 'actuator', id: nextId(), actuator: payload, x, y }]);
    else if (type === 'const') {
      const raw = typeof payload === 'string' ? payload : String(payload);
      const num = parseFloat(raw);
      setNodes((p) => [...p, { kind: 'const', id: nextId(), value: isNaN(num) ? 0 : num, raw, x, y }]);
    } else setNodes((p) => [...p, { kind: 'operation', id: nextId(), operation: payload, x, y }]);
  };

  const addNumberNode = () => {
    const rect = canvasRef.current!.getBoundingClientRect();
    addNode('const', newNumber, rect.width / 2 - 80, rect.height / 2 - 30);
  };

  const onPaletteDragStart = (e: React.DragEvent, type: string, payload: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type, payload }));
  };
  const onCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    const data = JSON.parse(raw);
    const rect = canvasRef.current!.getBoundingClientRect();
    addNode(data.type, data.payload, e.clientX - rect.left - 80, e.clientY - rect.top - 30);
  };
  const onCanvasDragOver = (e: React.DragEvent) => e.preventDefault();

  const onNodeMouseDown = (e: React.MouseEvent, node: GraphNode) => {
    e.stopPropagation();
    const rect = canvasRef.current!.getBoundingClientRect();
    setDragging({ id: node.id, offsetX: e.clientX - rect.left - node.x, offsetY: e.clientY - rect.top - node.y });
  };

  const onCanvasMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (dragging) {
      setNodes((p) => p.map((n) => n.id === dragging.id
        ? { ...n, x: Math.max(0, mx - dragging.offsetX), y: Math.max(0, my - dragging.offsetY) } : n));
    }
    if (connecting) setConnecting({ ...connecting, mouseX: mx, mouseY: my });
  };
  const onCanvasMouseUp = () => { setDragging(null); if (connecting) setConnecting(null); };

  const outputPos = (n: GraphNode) => ({ x: n.x + 160, y: n.y + 30 });
  const inputPos  = (n: GraphNode, i: number) => {
    const total = n.kind === 'operation' ? n.operation.inputs : 1;
    const spacing = 60 / (total + 1);
    return { x: n.x, y: n.y + 15 + spacing * (i + 1) };
  };

  const startConnect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const rect = canvasRef.current!.getBoundingClientRect();
    setConnecting({ from: id, mouseX: e.clientX - rect.left, mouseY: e.clientY - rect.top });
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

  // === итоговый Scenario ===
  const scenario = useMemo(
    () => graphToScenario(nodes, edges, scenarioMeta),
    [nodes, edges, scenarioMeta]
  );

  // сообщаем наружу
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

  return (
    <div className="flow-builder">
      {/* ===== Left palette ===== */}
      <div className="palette">
        <div className="palette-section">
          <h3>📡 Sensors</h3>
          <div className="palette-list">
            {sensors.map((s) => (
              <div key={s.id} className="palette-item sensor-item" draggable
                   onDragStart={(e) => onPaletteDragStart(e, 'sensor', s)}>
                <span className={`dot ${s.online ? 'online' : 'offline'}`} />
                <div className="item-info">
                  <div className="item-name">{s.name}</div>
                  <div className="item-meta">house : {s.houseId}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="palette-section">
          <h3>⚙️ Actuators</h3>
          <div className="palette-list">
            {actuators.map((a) => (
              <div key={a.id} className="palette-item actuator-item" draggable
                   onDragStart={(e) => onPaletteDragStart(e, 'actuator', a)}>
                <span className={`dot ${a.online ? 'online' : 'offline'}`} />
                <div className="item-info">
                  <div className="item-name">{a.name}</div>
                  <div className="item-meta">house : {a.houseId}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="palette-section">
          <h3>🔢 Numbers</h3>
          <div className="palette-list">
            <div className="num-add">
              <input type="number" step="any" value={newNumber}
                     onChange={(e) => setNewNumber(e.target.value)}
                     className="num-input" placeholder="e.g. 3.14" />
              <button onClick={addNumberNode} className="num-add-btn">Add</button>
            </div>
            <div className="palette-item const-item" draggable
                 onDragStart={(e) => onPaletteDragStart(e, 'const', '0')}>
              <div className="item-info">
                <div className="item-name">Number (0)</div>
                <div className="item-meta">drag to canvas</div>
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
                <span className="badge">SENSOR</span>
                <button className="del" onClick={() => deleteNode(n.id)}>×</button>
              </div>
              <div className="node-title">{n.sensor.name}</div>
              <div className="node-body"><span>value = {n.sensor.value ?? 'null'}</span></div>
              <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
            </div>
          );
          if (n.kind === 'actuator') return (
            <div key={n.id} className="node actuator-node" style={{ left: n.x, top: n.y }}
                 onMouseDown={(e) => onNodeMouseDown(e, n)}>
              <div className="node-header">
                <span className="badge">ACTUATOR</span>
                <button className="del" onClick={() => deleteNode(n.id)}>×</button>
              </div>
              <div className="node-title">{n.actuator.name}</div>
              <div className="node-body">set(x)</div>
              <div className="port input" onMouseUp={(e) => finishConnect(e, n.id, 0)} />
            </div>
          );
          if (n.kind === 'const') return (
            <div key={n.id} className="node const-node" style={{ left: n.x, top: n.y }}
                 onMouseDown={(e) => onNodeMouseDown(e, n)}>
              <div className="node-header">
                <span className="badge">NUMBER</span>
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
          return (
            <div key={n.id} className={`node operation-node cat-${n.operation.category}`}
                 style={{ left: n.x, top: n.y }} onMouseDown={(e) => onNodeMouseDown(e, n)}>
              <div className="node-header">
                <span className="badge">{n.operation.category.toUpperCase()}</span>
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

      {/* ===== Right palette ===== */}
      <div className="palette">
        <div className="palette-section">
          <h3>🧠 Operations</h3>
          <div className="palette-list">
            {OPERATIONS.map((op) => (
              <div key={op.type} className={`palette-item op-item cat-${op.category}`} draggable
                   onDragStart={(e) => onPaletteDragStart(e, 'operation', op)}>
                <div className="item-info">
                  <div className="item-name">{op.label}</div>
                  <div className="item-meta">{op.inputs} in · {op.outputs} out</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="palette-section">
          <h3>💾 Save</h3>
          <button
            className="num-add-btn"
            onClick={saveScenario}
            disabled={saving || scenario.conditions.length === 0}
            style={{ width: '100%', padding: '10px' }}
          >
            {saving ? 'Saving…' : 'Save scenario'}
          </button>
          {saveError && (
            <div style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>
              {saveError}
            </div>
          )}
        </div>
        <div className="palette-section">
          <h3>📜 Scenario JSON</h3>
          <pre className="compiled">{JSON.stringify(scenario, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}