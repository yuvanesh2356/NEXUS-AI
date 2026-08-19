import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { GitBranch, Shield, Eye, Database, Info, User, Phone, CreditCard, Globe, ArrowLeft, Radio } from 'lucide-react';
import { getGraph } from '../api';
import { LoadingState, DisclaimerBar } from '../components/UI';

// Custom Node styles & colors mapping
const NODE_TYPES_CONFIG = {
  Person: { icon: User, border: 'border-blue-500', bg: 'bg-blue-500/10', text: 'text-blue-400' },
  Phone: { icon: Phone, border: 'border-emerald-500', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  BankAccount: { icon: CreditCard, border: 'border-amber-500', bg: 'bg-amber-500/10', text: 'text-amber-400' },
  SocialAccount: { icon: Globe, border: 'border-pink-500', bg: 'bg-pink-500/10', text: 'text-pink-400' },
};

function CustomNode({ data }) {
  const config = NODE_TYPES_CONFIG[data.type] || { icon: Info, border: 'border-slate-500', bg: 'bg-slate-500/10', text: 'text-slate-400' };
  const Icon = config.icon;
  
  return (
    <div className={`px-3 py-2 rounded-md border-2 ${config.border} ${config.bg} text-slate-100 min-w-[150px] shadow-lg shadow-black/50 ${data.is_bridge ? 'bridge-glow bridge-pulse border-gold-500' : ''}`}>
      <div className="flex items-center gap-2">
        <Icon size={14} className={data.is_bridge ? 'text-gold-400' : config.text} />
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{data.type}</div>
          <div className="text-xs font-bold truncate">{data.label}</div>
        </div>
      </div>
      {data.is_bridge && (
        <div className="mt-1 text-[8px] bg-gold-500/20 text-gold-400 font-bold px-1 py-0.5 rounded text-center border border-gold-500/30">
          DETECTED BRIDGE
        </div>
      )}
    </div>
  );
}

export default function InvestigationGraph() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [highlightBridge, setHighlightBridge] = useState(false);

  const nodeTypes = useMemo(() => ({
    Person: CustomNode,
    Phone: CustomNode,
    BankAccount: CustomNode,
    SocialAccount: CustomNode,
  }), []);

  useEffect(() => {
    getGraph(caseId)
      .then((data) => {
        // Position nodes in a neat circle or grid layout for demo
        const nodePositions = {
          'person-001': { x: 150, y: 150 }, // Aryan Mehta
          'person-002': { x: 550, y: 150 }, // Priya Sharma
          'person-003': { x: 350, y: 250 }, // Rohan Das (Bridge)
          'person-004': { x: 350, y: 80 },  // Kavitha Menon
          'phone-001': { x: 80, y: 230 },   // Phone A
          'phone-002': { x: 620, y: 230 },  // Phone B
          'phone-003': { x: 350, y: 360 },  // Phone C
          'phone-004': { x: 230, y: 60 },   // Phone D
          'acc-001': { x: 80, y: 80 },      // Acc A
          'acc-002': { x: 620, y: 80 },     // Acc B
          'acc-003': { x: 450, y: 310 },     // Acc C
          'acc-004': { x: 500, y: 50 },      // Acc D
          'soc-001': { x: 150, y: 20 },      // Soc A
          'soc-002': { x: 550, y: 20 },      // Soc B
          'soc-003': { x: 250, y: 310 },     // Soc C
        };

        const mappedNodes = data.nodes.map((node) => ({
          id: node.id,
          type: node.type, // Map to CustomNode
          data: {
            label: node.label,
            type: node.type,
            is_bridge: node.is_bridge,
            ...node.data,
          },
          position: nodePositions[node.id] || { x: Math.random() * 400 + 100, y: Math.random() * 300 + 50 },
        }));

        const mappedEdges = data.edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.label,
          animated: edge.weight > 2.0,
          labelStyle: { fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' },
          labelBgStyle: { fill: '#0c1a2e', fillOpacity: 0.8 },
          style: {
            stroke: edge.weight > 3.0 ? '#f0c040' : '#1e2f47',
            strokeWidth: edge.weight > 2.0 ? 2 : 1.5,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 15,
            height: 15,
            color: edge.weight > 3.0 ? '#f0c040' : '#1e2f47',
          },
          data: edge,
        }));

        setNodes(mappedNodes);
        setEdges(mappedEdges);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [caseId, setNodes, setEdges]);

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  }, []);

  const onEdgeClick = useCallback((event, edge) => {
    setSelectedEdge(edge.data);
    setSelectedNode(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  const runBridgeVisualEffect = () => {
    setHighlightBridge(true);
    // highlight Rohan Das (person-003) and animate its edges
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === 'person-003' || n.id === 'phone-003' || n.id === 'acc-003' || n.id === 'soc-003') {
          return {
            ...n,
            data: { ...n.data, is_bridge: true },
          };
        }
        return n;
      })
    );
    setEdges((eds) =>
      eds.map((e) => {
        if (e.source === 'person-003' || e.target === 'person-003' || e.source === 'phone-003' || e.target === 'phone-003' || e.source === 'acc-003' || e.target === 'acc-003' || e.source === 'soc-003' || e.target === 'soc-003') {
          return {
            ...e,
            animated: true,
            style: { stroke: '#f0c040', strokeWidth: 3 },
            markerEnd: { ...e.markerEnd, color: '#f0c040' },
          };
        }
        return e;
      })
    );
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-border bg-navy-900/40 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/cases/${caseId}`)} className="btn-ghost p-1.5 rounded-full">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <GitBranch size={18} className="text-gold-500" /> Case Investigation Graph
            </h1>
            <p className="text-xs text-slate-500">Interactive multi-entity relationship mapping</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={runBridgeVisualEffect}
            className="btn-primary text-xs flex items-center gap-2"
          >
            <Radio size={14} className={highlightBridge ? 'animate-pulse text-navy-900' : ''} />
            Run Bridge Analysis
          </button>
        </div>
      </div>

      <DisclaimerBar />

      <div className="flex-1 flex overflow-hidden">
        {/* React Flow Container */}
        <div className="flex-1 h-full relative">
          {loading ? (
            <LoadingState message="Loading relationship graph..." />
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              onEdgeClick={onEdgeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              fitView
            >
              <Background color="#1e2f47" gap={16} />
              <Controls />
              <MiniMap
                nodeColor={(n) => {
                  if (n.id === 'person-003') return '#f0c040';
                  if (n.type === 'Person') return '#3b82f6';
                  if (n.type === 'Phone') return '#10b981';
                  if (n.type === 'BankAccount') return '#f59e0b';
                  return '#ec4899';
                }}
                maskColor="rgba(4, 13, 26, 0.7)"
              />
            </ReactFlow>
          )}

          {highlightBridge && (
            <div className="absolute top-4 left-4 bg-gold-500/10 border border-gold-500/30 p-3 rounded-lg max-w-sm backdrop-blur-md animate-slide-up shadow-lg">
              <div className="flex items-center gap-2 text-gold-500 font-semibold text-xs uppercase tracking-wider">
                <Radio size={14} className="animate-pulse" />
                Bridge Detected
              </div>
              <div className="text-xs text-slate-200 mt-1 font-semibold">Rohan Das (person-003)</div>
              <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Connects Network A (Aryan Mehta) and Network B (Priya Sharma) via CDR (+91 90000-33333), Banking (AC-1003), IPDR (10.10.10.5) and Social (@shadow_trace).
              </div>
              <button
                className="mt-2 text-[10px] text-gold-500 hover:underline flex items-center gap-1 font-medium"
                onClick={() => navigate(`/cases/${caseId}/bridge`)}
              >
                Inspect Bridge Evidence &rarr;
              </button>
            </div>
          )}
        </div>

        {/* Selected Entity / Edge Sidebar Details */}
        <div className="w-80 border-l border-surface-border bg-navy-900/50 p-4 flex flex-col gap-4 overflow-y-auto flex-shrink-0">
          {!selectedNode && !selectedEdge && (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 gap-2">
              <Info size={24} className="text-slate-600" />
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Workspace Details</div>
              <p className="text-[11px] text-slate-600 leading-relaxed px-4">
                Select any node or connecting edge in the graph to inspect detailed records, timestamps, and confidence values.
              </p>
            </div>
          )}

          {selectedNode && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-surface-border pb-3">
                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{selectedNode.data.type}</div>
                <div className="text-base font-bold text-slate-100 mt-0.5">{selectedNode.data.label}</div>
                {selectedNode.data.alias && (
                  <div className="text-xs text-slate-400 mt-1 font-mono">Alias: {selectedNode.data.alias}</div>
                )}
              </div>

              <div className="space-y-3">
                {selectedNode.data.risk_score !== undefined && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Risk Assessment Score</div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-navy-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${selectedNode.data.risk_score > 7 ? 'bg-red-500' : 'bg-gold-500'}`}
                          style={{ width: `${selectedNode.data.risk_score * 10}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-300">{selectedNode.data.risk_score}/10</span>
                    </div>
                  </div>
                )}

                {selectedNode.data.location && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Primary Location</div>
                    <div className="text-xs text-slate-300 mt-0.5">{selectedNode.data.location}</div>
                  </div>
                )}

                {selectedNode.data.carrier && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Carrier</div>
                    <div className="text-xs text-slate-300 mt-0.5 font-mono">{selectedNode.data.carrier}</div>
                  </div>
                )}

                {selectedNode.data.bank_name && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Bank Name</div>
                    <div className="text-xs text-slate-300 mt-0.5">{selectedNode.data.bank_name}</div>
                  </div>
                )}

                {selectedNode.data.platform && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Platform</div>
                    <div className="text-xs text-slate-300 mt-0.5 font-mono">{selectedNode.data.platform}</div>
                  </div>
                )}

                {selectedNode.data.note && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Investigator Notes</div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed bg-navy-800 p-2.5 rounded border border-surface-border">
                      {selectedNode.data.note}
                    </p>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    className="btn-secondary w-full text-xs justify-center py-2"
                    onClick={() => navigate(`/cases/${caseId}/evidence`)}
                  >
                    View Source Records
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedEdge && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-surface-border pb-3">
                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Relationship link</div>
                <div className="text-sm font-bold text-gold-500 mt-0.5">{selectedEdge.label}</div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Information Source</div>
                  <div className="mt-1">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      selectedEdge.source_type === 'CDR' ? 'bg-emerald-500/20 text-emerald-400' :
                      selectedEdge.source_type === 'BANKING' ? 'bg-amber-500/20 text-amber-400' :
                      selectedEdge.source_type === 'IPDR' ? 'bg-violet-500/20 text-violet-400' :
                      'bg-pink-500/20 text-pink-400'
                    }`}>
                      {selectedEdge.source_type}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Link weight / confidence</div>
                  <div className="text-xs font-mono text-slate-300 mt-0.5">{selectedEdge.weight.toFixed(1)} / 5.0</div>
                </div>

                {selectedEdge.timestamp && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Detected timestamp</div>
                    <div className="text-xs font-mono text-slate-300 mt-0.5">
                      {new Date(selectedEdge.timestamp).toLocaleString('en-IN')}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    className="btn-secondary w-full text-xs justify-center py-2"
                    onClick={() => navigate(`/cases/${caseId}/timeline`)}
                  >
                    View in Timeline (RECON)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
