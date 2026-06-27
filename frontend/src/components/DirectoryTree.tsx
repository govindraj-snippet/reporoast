import { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, File, Search, Filter } from 'lucide-react';

// Types for directory structure
export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  path: string;
  children?: FileNode[];
  extension?: string;
  size?: number;
}

interface DirectoryTreeProps {
  data: FileNode[];
  filter?: 'all' | 'code';
}

// Code file extensions to show
const CODE_EXTENSIONS = new Set([
  'java', 'js', 'jsx', 'ts', 'tsx', 'py', 'go', 'rs', 'c', 'cpp', 'h', 'hpp',
  'cs', 'php', 'rb', 'kt', 'scala', 'swift', 'dart', 'lua', 'r', 'm', 'mm',
  'sql', 'sh', 'bash', 'zsh', 'ps1', 'yaml', 'yml', 'json', 'xml', 'toml',
  'graphql', 'vue', 'svelte', 'html', 'css', 'scss', 'less', 'md', 'tsx', 'jsx'
]);

const CONFIG_EXTENSIONS = new Set([
  'yaml', 'yml', 'json', 'toml', 'ini', 'conf', 'config', 'xml', 'props', 'env'
]);

const getFileIconColor = (extension?: string) => {
  if (!extension) return 'text-slate-400';

  const ext = extension.toLowerCase();

  if (['java', 'js', 'jsx', 'ts', 'tsx'].includes(ext)) return 'text-yellow-400';
  if (['py', 'pyw'].includes(ext)) return 'text-blue-400';
  if (['go'].includes(ext)) return 'text-cyan-400';
  if (['rs'].includes(ext)) return 'text-orange-400';
  if (['c', 'cpp', 'h', 'hpp'].includes(ext)) return 'text-blue-300';
  if (['cs'].includes(ext)) return 'text-purple-400';
  if (['php'].includes(ext)) return 'text-indigo-400';
  if (['rb'].includes(ext)) return 'text-red-400';
  if (['kt'].includes(ext)) return 'text-purple-300';
  if (['swift'].includes(ext)) return 'text-orange-300';
  if (['html', 'htm'].includes(ext)) return 'text-orange-500';
  if (['css', 'scss', 'less', 'sass'].includes(ext)) return 'text-blue-500';
  if (['vue', 'svelte'].includes(ext)) return 'text-green-400';
  if (['sql'].includes(ext)) return 'text-slate-300';
  if (CONFIG_EXTENSIONS.has(ext)) return 'text-green-300';
  if (['md', 'markdown'].includes(ext)) return 'text-slate-300';
  if (['svg'].includes(ext)) return 'text-yellow-300';
  if (['png', 'jpg', 'jpeg', 'gif', 'ico', 'webp'].includes(ext)) return 'text-pink-400';

  return 'text-slate-400';
};

const getFileIcon = (extension?: string) => {
  return <File className={`w-4 h-4 ${getFileIconColor(extension)}`} />;
};

// Filter tree nodes based on filter type
const filterTree = (nodes: FileNode[], filter: 'all' | 'code'): FileNode[] => {
  return nodes
    .map(node => {
      if (node.type === 'directory') {
        const filteredChildren = filterTree(node.children || [], filter);
        if (filteredChildren.length === 0) return null;
        return { ...node, children: filteredChildren };
      } else {
        // It's a file
        if (filter === 'code') {
          const ext = node.extension?.toLowerCase() || '';
          if (!CODE_EXTENSIONS.has(ext)) return null;
        }
        return node;
      }
    })
    .filter((node): node is FileNode => node !== null);
};

// Tree Node Component
interface TreeNodeProps {
  node: FileNode;
  level: number;
  filter: 'all' | 'code';
  searchTerm: string;
}

function TreeNode({ node, level, filter, searchTerm }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Expand first 2 levels by default
  const hasChildren = node.type === 'directory' && node.children && node.children.length > 0;
  const isHighlighted = searchTerm && node.name.toLowerCase().includes(searchTerm.toLowerCase());

  const handleClick = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const paddingLeft = `${level * 1.5 + 0.5}rem`;

  return (
    <div>
      <div
        className={`flex items-center gap-1 py-1.5 px-2 hover:bg-slate-800/50 rounded-lg cursor-pointer transition-all duration-150 ${
          node.type === 'directory' ? 'font-medium' : ''
        } ${isHighlighted ? 'bg-purple-900/20 border border-purple-700/30' : ''}`}
        style={{ paddingLeft }}
        onClick={handleClick}
        title={node.path}
      >
        {/* Expand/Collapse Icon */}
        {hasChildren ? (
          <span className="flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" />
            )}
          </span>
        ) : (
          <span className="w-4" />
        )}

        {/* Folder/File Icon */}
        <span className="flex-shrink-0">
          {node.type === 'directory' ? (
            isExpanded ? (
              <FolderOpen className="w-5 h-5 text-blue-400" />
            ) : (
              <Folder className="w-5 h-5 text-blue-400" />
            )
          ) : (
            getFileIcon(node.extension)
          )}
        </span>

        {/* Name */}
        <span className={`truncate ${
          node.type === 'directory' ? 'text-blue-200' : 'text-slate-300'
        } ${isHighlighted ? 'text-purple-300' : ''}`}>
          {node.name}
        </span>

        {/* File count for directories */}
        {node.type === 'directory' && node.children && (
          <span className="text-xs text-slate-500 ml-auto">
            {node.children.filter(c => c.type === 'file').length} files
          </span>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div>
          {node.children!.map((child, index) => (
            <TreeNode
              key={`${child.path}-${index}`}
              node={child}
              level={level + 1}
              filter={filter}
              searchTerm={searchTerm}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DirectoryTree({ data, filter = 'code' }: DirectoryTreeProps) {
  const [currentFilter, setCurrentFilter] = useState<'all' | 'code'>(filter);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    let result = filterTree(data, currentFilter);

    if (searchTerm) {
      result = filterBySearch(result, searchTerm.toLowerCase());
    }

    return result;
  }, [data, currentFilter, searchTerm]);

  const filterBySearch = (nodes: FileNode[], term: string): FileNode[] => {
    return nodes
      .map(node => {
        if (node.type === 'directory') {
          const filteredChildren = filterBySearch(node.children || [], term);
          const nameMatches = node.name.toLowerCase().includes(term);
          if (nameMatches || filteredChildren.length > 0) {
            return { ...node, children: filteredChildren.length > 0 ? filteredChildren : node.children };
          }
          return null;
        } else {
          if (node.name.toLowerCase().includes(term)) {
            return node;
          }
          return null;
        }
      })
      .filter((node): node is FileNode => node !== null);
  };

  const totalFiles = useMemo(() => {
    let count = 0;
    const countFiles = (nodes: FileNode[]) => {
      nodes.forEach(node => {
        if (node.type === 'file') count++;
        if (node.children) countFiles(node.children);
      });
    };
    countFiles(filteredData);
    return count;
  }, [filteredData]);

  const totalDirs = useMemo(() => {
    let count = 0;
    const countDirs = (nodes: FileNode[]) => {
      nodes.forEach(node => {
        if (node.type === 'directory') {
          count++;
          if (node.children) countDirs(node.children);
        }
      });
    };
    countDirs(filteredData);
    return count;
  }, [filteredData]);

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 shadow-2xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-900/50 rounded-xl flex items-center justify-center">
            <Folder className="w-5 h-5 text-blue-400" />
          </div>
          Directory Structure
        </h3>

        {/* Filter Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800/50 rounded-xl p-1 border border-slate-700/50">
            <button
              onClick={() => setCurrentFilter('code')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                currentFilter === 'code'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Filter className="w-4 h-4" />
              Code Only
            </button>
            <button
              onClick={() => setCurrentFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                currentFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Files
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search files and folders..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
        />
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-slate-800/50">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/30 rounded-lg">
          <Folder className="w-4 h-4 text-blue-400" />
          <span className="text-sm text-slate-400">{totalDirs} directories</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/30 rounded-lg">
          <File className="w-4 h-4 text-slate-400" />
          <span className="text-sm text-slate-400">{totalFiles} files</span>
        </div>
      </div>

      {/* Tree */}
      <div className="bg-slate-950/50 rounded-xl p-4 max-h-[500px] overflow-y-auto custom-scrollbar border border-slate-800/30">
        {filteredData.length > 0 ? (
          filteredData.map((node, index) => (
            <TreeNode
              key={`${node.path}-${index}`}
              node={node}
              level={0}
              filter={currentFilter}
              searchTerm={searchTerm}
            />
          ))
        ) : (
          <div className="text-center text-slate-500 py-12">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No files found with current filters</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-slate-800/50">
        <div className="flex flex-wrap gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <File className="w-3.5 h-3.5 text-yellow-400" /> Java/JS/TS
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <File className="w-3.5 h-3.5 text-blue-400" /> Python
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <File className="w-3.5 h-3.5 text-cyan-400" /> Go
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <File className="w-3.5 h-3.5 text-orange-400" /> Rust
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <File className="w-3.5 h-3.5 text-green-300" /> Config
          </span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/30 rounded-lg">
            <File className="w-3.5 h-3.5 text-slate-300" /> Docs/Other
          </span>
        </div>
      </div>
    </div>
  );
}
