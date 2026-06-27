import { Clock, Github, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  isOpen: boolean;
  history: Array<{
    id: string;
    repoUrl: string;
    timestamp: number;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  }>;
  onSelectRepo: (repoUrl: string) => void;
}

export function Sidebar({ isOpen, history, onSelectRepo }: SidebarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const formatRepoName = (url: string) => {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (match) {
      return `${match[1]}/${match[2]}`;
    }
    return url;
  };

  const formatTimestamp = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-500';
      case 'PROCESSING':
      case 'PENDING':
        return 'bg-yellow-500 animate-pulse';
      case 'FAILED':
        return 'bg-red-500';
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => {/* Handle close */}}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 bottom-0 w-64 bg-slate-950/95 backdrop-blur-xl border-r border-slate-800/50 z-40 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="h-full flex flex-col p-4">
          {/* Section header */}
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Recent Analyses</h2>
            {history.length > 0 && (
              <button
                onClick={() => {/* Clear history */}}
                className="p-1.5 hover:bg-slate-800/50 rounded-lg transition-colors group"
                title="Clear history"
              >
                <Trash2 className="w-4 h-4 text-slate-500 group-hover:text-red-400" />
              </button>
            )}
          </div>

          {/* History list */}
          <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <Clock className="w-12 h-12 text-slate-700 mb-3" />
                <p className="text-sm text-slate-500">No analyses yet</p>
                <p className="text-xs text-slate-600 mt-1">Start by analyzing a repository</p>
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectRepo(item.repoUrl)}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`w-full p-3 rounded-xl transition-all duration-200 text-left group ${
                    hoveredId === item.id
                      ? 'bg-slate-800/50 shadow-lg shadow-slate-900/20'
                      : 'hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-slate-700/50 transition-colors">
                      <Github className="w-5 h-5 text-slate-400 group-hover:text-slate-300" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-300 truncate group-hover:text-white transition-colors">
                        {formatRepoName(item.repoUrl)}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">{formatTimestamp(item.timestamp)}</span>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(item.status)}`}></span>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer info */}
          <div className="mt-4 pt-4 border-t border-slate-800/50">
            <div className="px-2 text-xs text-slate-600">
              <p>History is stored locally</p>
              <p className="mt-1">Max 10 recent analyses</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
