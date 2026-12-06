import React, { useCallback, useMemo, useRef, useState } from 'react';
import './App.css';

// ---------- Types ----------
export interface Sensor {
  id: number;
  name: string;
  jwt: string;
  mqttTopic: string;
  houseId: number;
  value: number | null;
  storesLog: boolean;
  online: boolean;
}

export interface Actuator {
  id: number;
  name: string;
  jwt: string;
  mqttTopic: string;
  houseId: number;
  online: boolean;
}

// NEW: расширенный набор операций + сравнения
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
  // math
  { type: 'ADD',      label: 'Add (+)',       inputs: 2, outputs: 1, category: 'math' },
  { type: 'SUBTRACT', label: 'Subtract (-)',  inputs: 2, outputs: 1, category: 'math' },
  { type: 'MULTIPLY', label: 'Multiply (×)',  inputs: 2, outputs: 1, category: 'math' },
  { type: 'DIVIDE',   label: 'Divide (÷)',    inputs: 2, outputs: 1, category: 'math' },
  // NEW: сравнения
  { type: 'GT',  label: 'Greater (>)',       inputs: 2, outputs: 1, category: 'compare' },
  { type: 'LT',  label: 'Less (<)',          inputs: 2, outputs: 1, category: 'compare' },
  { type: 'GTE', label: 'Greater or eq (>=)',inputs: 2, outputs: 1, category: 'compare' },
  { type: 'LTE', label: 'Less or eq (<=)',   inputs: 2, outputs: 1, category: 'compare' },
  { type: 'EQ',  label: 'Equals (==)',       inputs: 2, outputs: 1, category: 'compare' },
  { type: 'NEQ', label: 'Not equals (!=)',   inputs: 2, outputs: 1, category: 'compare' },
  // logic
  { type: 'AND', label: 'AND', inputs: 2, outputs: 1, category: 'logic' },
  { type: 'OR',  label: 'OR',  inputs: 2, outputs: 1, category: 'logic' },
  { type: 'NOT', label: 'NOT', inputs: 1, outputs: 1, category: 'logic' },
  // control
  { type: 'IF', label: 'IF / Else', inputs: 3, outputs: 1, category: 'control' },
];

// ---------- Graph nodes ----------
export interface SensorNode   { kind: 'sensor';    id: string; sensor: Sensor;             x: number; y: number; }
export interface ActuatorNode { kind: 'actuator';  id: string; actuator: Actuator;         x: number; y: number; }
export interface OperationNode{ kind: 'operation'; id: string; operation: OperationDef;    x: number; y: number; }
// CHANGED: храним и число, и сырую строку — чтобы можно было вводить "1." или "-" без сброса
export interface ConstNode    { kind: 'const';     id: string; value: number; raw: string; x: number; y: number; }

export type GraphNode = SensorNode | ActuatorNode | OperationNode | ConstNode;

export interface Edge { id: string; from: string; to: string; inputIndex: number; }

let idCounter = 0;
const nextId = () => `n_${Date.now()}_${idCounter++}`;

// ---------- Sample data ----------
const SAMPLE_SENSORS: Sensor[] = [
  { id: 1, name: 'Temp Sensor', jwt: '...', mqttTopic: 'home/temp', houseId: 1, value: 22.5, storesLog: true, online: true },
  { id: 2, name: 'Humidity',    jwt: '...', mqttTopic: 'home/hum',  houseId: 1, value: 45,   storesLog: true, online: true },
];

const SAMPLE_ACTUATORS: Actuator[] = [
  { id: 1, name: 'Living Room Light', jwt: '...', mqttTopic: 'home/light1', houseId: 1, online: true },
  { id: 2, name: 'AC Unit',           jwt: '...', mqttTopic: 'home/ac',     houseId: 1, online: true },
];

// ---------- Component ----------
interface FlowBuilderProps {
  sensors?: Sensor[];
  actuators?: Actuator[];
}

export default function FlowBuilder({
  sensors = SAMPLE_SENSORS,
  actuators = SAMPLE_ACTUATORS,
}: FlowBuilderProps) {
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
      // CHANGED: храним raw-строку и распарсенное число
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
    setDragging({
      id: node.id,
      offsetX: e.clientX - rect.left - node.x,
      offsetY: e.clientY - rect.top - node.y,
    });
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

  const onCanvasMouseUp = () => {
    setDragging(null);
    if (connecting) setConnecting(null);
  };

  const outputPos = (node: GraphNode) => ({ x: node.x + 160, y: node.y + 30 });
  const inputPos = (node: GraphNode, idx: number) => {
    const total = node.kind === 'operation' ? node.operation.inputs : 1;
    const spacing = 60 / (total + 1);
    return { x: node.x, y: node.y + 15 + spacing * (idx + 1) };
  };

  const startConnect = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const rect = canvasRef.current!.getBoundingClientRect();
    setConnecting({ from: nodeId, mouseX: e.clientX - rect.left, mouseY: e.clientY - rect.top });
  };

  const finishConnect = (e: React.MouseEvent, nodeId: string, inputIndex: number) => {
    e.stopPropagation();
    if (!connecting) return;
    if (connecting.from === nodeId) { setConnecting(null); return; }
    setEdges((p) => [
      ...p.filter((ed) => !(ed.to === nodeId && ed.inputIndex === inputIndex)),
      { id: nextId(), from: connecting.from, to: nodeId, inputIndex },
    ]);
    setConnecting(null);
  };

  const deleteNode = (id: string) => {
    setNodes((p) => p.filter((n) => n.id !== id));
    setEdges((p) => p.filter((e) => e.from !== id && e.to !== id));
  };

  const deleteEdge = (id: string) => setEdges((p) => p.filter((e) => e.id !== id));

  // CHANGED: обновление значения константы по raw-строке
  const updateConstValue = (id: string, raw: string) => {
    const v = parseFloat(raw);
    setNodes((p) => p.map((n) => {
      if (n.id !== id || n.kind !== 'const') return n;
      return { ...n, raw, value: isNaN(v) ? 0 : v };
    }));
  };

  // ---------- Compile ----------
  const compiledExpression = useMemo(() => {
    const inEdgesTo = (id: string, inputIndex: number) => edges.find((e) => e.to === id && e.inputIndex === inputIndex);
    const visited = new Set<string>();

    const compileNode = (nodeId: string): string => {
      if (visited.has(nodeId)) return '/* cycle */';
      visited.add(nodeId);
      const node = getNode(nodeId);
      if (!node) return '';
      let result = '';
      if (node.kind === 'sensor') {
        result = `sensor("${node.sensor.name}").value`;
      } else if (node.kind === 'actuator') {
        result = `actuator("${node.actuator.name}")`;
      } else if (node.kind === 'const') {
        // CHANGED: сериализация числа — целые пишем без .0, дроби как есть
        result = Number.isInteger(node.value) ? String(node.value) : String(node.value);
      } else {
        const args = Array.from({ length: node.operation.inputs }, (_, i) => {
          const edge = inEdgesTo(nodeId, i);
          return edge ? compileNode(edge.from) : 'null';
        });
        switch (node.operation.type) {
          case 'ADD':      result = `(${args[0]} + ${args[1]})`; break;
          case 'SUBTRACT': result = `(${args[0]} - ${args[1]})`; break;
          case 'MULTIPLY': result = `(${args[0]} * ${args[1]})`; break;
          case 'DIVIDE':   result = `(${args[0]} / ${args[1]})`; break;
          // NEW: сравнения
          case 'GT':  result = `(${args[0]} > ${args[1]})`;  break;
          case 'LT':  result = `(${args[0]} < ${args[1]})`;  break;
          case 'GTE': result = `(${args[0]} >= ${args[1]})`; break;
          case 'LTE': result = `(${args[0]} <= ${args[1]})`; break;
          case 'EQ':  result = `(${args[0]} == ${args[1]})`; break;
          case 'NEQ': result = `(${args[0]} != ${args[1]})`; break;
          // logic
          case 'AND': result = `(${args[0]} && ${args[1]})`; break;
          case 'OR':  result = `(${args[0]} || ${args[1]})`; break;
          case 'NOT': result = `(!${args[0]})`; break;
          case 'IF':  result = `(${args[0]} ? ${args[1]} : ${args[2]})`; break;
        }
      }
      visited.delete(nodeId);
      return result;
    };

    const actuatorNodes = nodes.filter((n) => n.kind === 'actuator');
    const out: string[] = [];
    for (const act of actuatorNodes) {
      const incoming = edges.filter((e) => e.to === act.id);
      for (const edge of incoming) {
        out.push(`actuator("${(act as ActuatorNode).actuator.name}").set(${compileNode(edge.from)})`);
      }
    }
    return out.join(';\n');
  }, [nodes, edges, getNode]);

  const edgePath = (from: string, to: string, inputIndex: number) => {
    const f = getNode(from);
    const t = getNode(to);
    if (!f || !t) return '';
    const p1 = outputPos(f);
    const p2 = inputPos(t, inputIndex);
    const dx = Math.abs(p2.x - p1.x) / 2;
    return `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${p2.x - dx} ${p2.y}, ${p2.x} ${p2.y}`;
  };

  return (
    <div className="flow-builder">
      {/* Left palette */}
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
                  <div className="item-meta">{s.mqttTopic} · {s.value ?? 'null'}</div>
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
                  <div className="item-meta">{a.mqttTopic}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="palette-section">
          <h3>🔢 Numbers</h3>
          <div className="palette-list">
            <div className="num-add">
              {/* CHANGED: step="any" — разрешаем дроби */}
              <input
                type="number"
                step="any"
                value={newNumber}
                onChange={(e) => setNewNumber(e.target.value)}
                className="num-input"
                placeholder="e.g. 3.14"
              />
              <button onClick={addNumberNode} className="num-add-btn">Add</button>
            </div>
            <div className="palette-item const-item" draggable
                 onDragStart={(e) => onPaletteDragStart(e, 'const', '0')}>
              <div className="item-info">
                <div className="item-name">Number (0)</div>
                <div className="item-meta">drag to set value on canvas</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div ref={canvasRef} className="canvas"
           onDragOver={onCanvasDragOver} onDrop={onCanvasDrop}
           onMouseMove={onCanvasMouseMove} onMouseUp={onCanvasMouseUp}
           onMouseLeave={onCanvasMouseUp}>
        <svg className="edges">
          {edges.map((e) => (
            <g key={e.id}>
              <path d={edgePath(e.from, e.to, e.inputIndex)} className="edge-path" onClick={() => deleteEdge(e.id)} />
            </g>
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
          if (n.kind === 'sensor') {
            return (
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
          }
          if (n.kind === 'actuator') {
            return (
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
          }
          if (n.kind === 'const') {
            return (
              <div key={n.id} className="node const-node" style={{ left: n.x, top: n.y }}
                   onMouseDown={(e) => onNodeMouseDown(e, n)}>
                <div className="node-header">
                  <span className="badge">NUMBER</span>
                  <button className="del" onClick={() => deleteNode(n.id)}>×</button>
                </div>
                <div className="node-body">
                  {/* CHANGED: step="any" + raw-строка, чтобы можно было вводить "-", "1.", "0.5" */}
                  <input
                    type="number"
                    step="any"
                    className="const-input"
                    value={n.raw}
                    onChange={(e) => updateConstValue(n.id, e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="port output" onMouseDown={(e) => startConnect(e, n.id)} />
              </div>
            );
          }
          return (
            <div key={n.id} className={`node operation-node cat-${n.operation.category}`} style={{ left: n.x, top: n.y }}
                 onMouseDown={(e) => onNodeMouseDown(e, n)}>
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

      {/* Right palette */}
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
          <h3>📜 Compiled</h3>
          <pre className="compiled">{compiledExpression || '// drag nodes and connect them'}</pre>
        </div>
      </div>
    </div>
  );
}