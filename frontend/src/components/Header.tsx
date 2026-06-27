import { Menu, Home, PlusCircle, BarChart3 } from 'lucide-react';

interface HeaderProps {
  currentView: 'dashboard' | 'analyze' | 'results';
  onViewChange: (view: 'dashboard' | 'analyze' | 'results') => void;
  onToggleSidebar: () => void;
  analysisCount: number;
}

export function Header({ currentView, onViewChange, onToggleSidebar, analysisCount }: HeaderProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'analyze', label: 'New Analysis', icon: PlusCircle },
    { id: 'results', label: 'Results', icon: BarChart3 },
  ] as const;

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50 z-50">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 hover:bg-slate-800/50 rounded-xl transition-colors duration-200"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5 text-slate-400" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/20">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                RepoRadar
              </h1>
              <p className="text-xs text-slate-500">AI-Powered Code Analysis</p>
            </div>
          </div>
        </div>

        {/* Center - Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`px-4 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-purple-300 shadow-lg shadow-purple-900/20'
                    : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Stats badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-slate-400">{analysisCount} analyses</span>
          </div>

          {/* User avatar (placeholder) */}
          <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg cursor-pointer hover:shadow-purple-900/20 transition-shadow">
            <span className="text-white text-sm font-medium">U</span>
          </div>
        </div>
      </div>
    </header>
  );
}
