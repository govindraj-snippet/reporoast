import { useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Folder, File } from 'lucide-react';
import type { FileNode } from '../types';

interface TreeDiagramProps {
  data: FileNode[];
}

// Tree node component
function TreeNode({ data }: { data: any }) {
  const isFolder = data.type === 'directory';
  const childCount = data.childCount || 0;

  return (
    <div
      style={{
        background: isFolder ? '#1e3a8a' : '#334155',
        border: `2px solid ${isFolder ? '#3b82f6' : '#64748b'}`,
        borderRadius: '8px',
        padding: '8px 12px',
        minWidth: '90px',
        fontFamily: 'monospace',
        fontSize: '11px',
        textAlign: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
        {isFolder ? (
          <Folder size={13} style={{ color: '#93c5fd', flexShrink: 0 }} />
        ) : (
          <File size={13} style={{ color: '#cbd5e1', flexShrink: 0 }} />
        )}
        <span style={{ color: '#f1f5f9', fontWeight: isFolder ? '600' : '400', fontSize: '11px' }}>
          {data.label}
        </span>
      </div>
    </div>
  );
}

const nodeTypes = {
  treenode: TreeNode,
};

// Build tree with proper top-down layout
function buildTopDownTree(files: FileNode[]): { nodes: Node[], edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  let nodeId = 0;

  const HORIZONTAL_SPACING = 140;
  const VERTICAL_SPACING = 100;

  // Recursive function to build tree
  function buildNode(
    file: FileNode,
    x: number,
    y: number,
    parentId: string | null = null
  ): void {
    const currentNodeId = `node-${nodeId++}`;
    const isFolder = file.type === 'directory';
    const children = file.children || [];
    const childCount = children.length;

    // Add current node
    nodes.push({
      id: currentNodeId,
      type: 'treenode',
      position: { x, y },
      data: {
        label: file.name,
        type: file.type,
        extension: file.extension,
        childCount: childCount,
        path: file.path,
      },
    });

    // Connect to parent
    if (parentId) {
      edges.push({
        id: `edge-${parentId}-${currentNodeId}`,
        source: parentId,
        target: currentNodeId,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#60a5fa', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa' },
      });
    }

    // Position children if directory
    if (isFolder && childCount > 0) {
      const totalChildWidth = (childCount - 1) * HORIZONTAL_SPACING;
      const startX = x - totalChildWidth / 2;

      children.forEach((child, index) => {
        const childX = startX + index * HORIZONTAL_SPACING;
        const childY = y + VERTICAL_SPACING;
        buildNode(child, childX, childY, currentNodeId);
      });
    }
  }

  // Process all root-level files
  if (files && files.length > 0) {
    const rootCount = Math.min(files.length, 6); // Limit to 6 root items
    const totalRootWidth = (rootCount - 1) * HORIZONTAL_SPACING;
    const startRootX = 400 - totalRootWidth / 2;

    files.slice(0, rootCount).forEach((file, index) => {
      buildNode(file, startRootX + index * HORIZONTAL_SPACING, 50, null);
    });
  }

  return { nodes, edges };
}

export function TreeDiagram({ data }: TreeDiagramProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    if (!data || data.length === 0) {
      return { nodes: [], edges: [] };
    }
    return buildTopDownTree(data);
  }, [data]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div style={{ background: '#0f172a', borderRadius: '16px', padding: '24px', border: '1px solid #1e293b' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#1e40af', padding: '10px', borderRadius: '12px' }}>
            <Folder size={22} style={{ color: '#60a5fa' }} />
          </div>
          Repository Tree Structure
        </h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span style={{ background: '#1e293b', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', color: '#94a3b8' }}>
            {nodes.length} nodes
          </span>
          <span style={{ background: '#1e293b', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', color: '#94a3b8' }}>
            {edges.length} connections
          </span>
        </div>
      </div>

      <div style={{ height: '600px', background: '#020617', borderRadius: '12px', border: '1px solid #1e293b', overflow: 'hidden' }}>
        {nodes.length > 0 ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            defaultEdgeOptions={{ type: 'smoothstep', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } }}
          >
            <Background color="#1e293b" gap={20} />
            <Controls style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
          </ReactFlow>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
            <div style={{ textAlign: 'center' }}>
              <Folder size={48} style={{ opacity: 0.5, margin: '0 auto 12px' }} />
              <p>No directory structure available</p>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #1e293b' }}>
        <p style={{ color: '#94a3b8', fontSize: '12px' }}>
          💡 Tree shows root folders at top, branching down to subdirectories and files. Drag to pan, scroll to zoom.
        </p>
      </div>
    </div>
  );
}
