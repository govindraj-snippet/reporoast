import { useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { DiagramData as DiagramDataType } from '../types';

interface DiagramViewProps {
  data: DiagramDataType;
}

// Custom node component
function CustomNode({ data }: { data: any }) {
  const getNodeColor = (type: string) => {
    const colors: Record<string, string> = {
      controller: 'bg-red-500',
      service: 'bg-blue-500',
      model: 'bg-green-500',
      repository: 'bg-yellow-500',
      database: 'bg-purple-500',
      config: 'bg-slate-500',
      package: 'bg-cyan-500',
      script: 'bg-orange-500',
      test: 'bg-pink-500',
      doc: 'bg-indigo-500',
      component: 'bg-teal-500',
      utils: 'bg-amber-500',
      folder: 'bg-blue-400',
      subfolder: 'bg-cyan-400',
      file: 'bg-slate-400',
      root: 'bg-slate-600',
    };
    return colors[type] || 'bg-slate-600';
  };

  const getNodeIcon = (type: string) => {
    const icons: Record<string, string> = {
      controller: '🎮',
      service: '⚙️',
      model: '📊',
      repository: '📦',
      database: '🗄️',
      config: '⚙️',
      package: '📁',
      script: '📜',
      test: '🧪',
      doc: '📄',
      component: '🧩',
      utils: '🛠️',
      folder: '📁',
      subfolder: '📂',
      file: '📄',
      root: '🏠',
    };
    return icons[type] || '📦';
  };

  return (
    <div className="px-4 py-3 bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-xl shadow-lg min-w-[180px] hover:border-slate-600/50 transition-colors">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{getNodeIcon(data.type)}</span>
        <div className={`w-2 h-2 rounded-full ${getNodeColor(data.type)}`}></div>
        <div className="font-semibold text-white text-sm">{data.label}</div>
      </div>
      <div className="text-xs text-slate-400 space-y-1">
        {data.files?.slice(0, 3).map((file: string, i: number) => (
          <div key={i} className="truncate flex items-center gap-1.5">
            <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
            {file}
          </div>
        ))}
        {(data.files?.length || 0) > 3 && (
          <div className="text-slate-500 pt-1">+{data.files.length - 3} more</div>
        )}
      </div>
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

export function DiagramView({ data }: DiagramViewProps) {
  const initialNodes: Node[] = useMemo(() => {
    return data.components.map((comp, i) => ({
      id: comp.name,
      type: 'custom',
      position: {
        x: (i % 3) * 300 + 50,
        y: Math.floor(i / 3) * 200 + 50,
      },
      data: {
        label: comp.name,
        type: comp.type,
        files: comp.files,
      },
    }));
  }, [data]);

  const initialEdges: Edge[] = useMemo(() => {
    return data.connections.map((conn, i) => ({
      id: `e${i}`,
      source: conn.from,
      target: conn.to,
      label: conn.type,
      animated: true,
      style: { stroke: '#a855f7', strokeWidth: 2 },
      labelStyle: { fill: '#fff', fontSize: 11, fontWeight: 500 },
      labelBgStyle: { fill: '#1e1b4b', fillOpacity: 0.9, borderRadius: 4 },
    }));
  }, [data]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-800/50 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-900/50 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          Architecture Diagram
        </h3>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-800/30 rounded-lg border border-slate-700/30">
            <span className="text-sm text-slate-400">{data.components.length} components</span>
          </div>
          <div className="px-3 py-1.5 bg-slate-800/30 rounded-lg border border-slate-700/30">
            <span className="text-sm text-slate-400">{data.connections.length} connections</span>
          </div>
        </div>
      </div>

      {/* Diagram */}
      <div className="h-[500px] rounded-xl overflow-hidden bg-slate-950/50 border border-slate-800/30">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
        >
          <Background color="#1e293b" gap={16} />
          <Controls className="bg-slate-800/80 border border-slate-700/50 rounded-xl" />
          <MiniMap
            nodeColor={(node) => {
              const types: Record<string, string> = {
                controller: '#ef4444',
                service: '#3b82f6',
                model: '#22c55e',
                repository: '#eab308',
                database: '#a855f7',
              };
              return types[node.data.type] || '#64748b';
            }}
            className="bg-slate-800/80 border border-slate-700/50 rounded-xl"
            maskColor="rgba(0, 0, 0, 0.5)"
          />
        </ReactFlow>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-slate-800/50">
        <div className="flex flex-wrap gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <span className="w-2 h-2 bg-red-500 rounded-full"></span> Controllers
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span> Services
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span> Models
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span> Repositories
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span> Databases
          </span>
        </div>
      </div>
    </div>
  );
}
