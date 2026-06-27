import { useState, useEffect } from 'react';
import { RepoInput } from './components/RepoInput';
import { LoadingState } from './components/LoadingState';
import { DiagramView } from './components/DiagramView';
import { TreeDiagram } from './components/TreeDiagram';
import { RoastCard } from './components/RoastCard';
import { DirectoryTree } from './components/DirectoryTree';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { submitAnalysis, pollStatus } from './services/api';
import type { AnalysisResponse, AnalysisStatus } from './types';
import './App.css';

function App() {
  const [requestId, setRequestId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'analyze' | 'results'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [history, setHistory] = useState<Array<{
    id: string;
    repoUrl: string;
    timestamp: number;
    status: AnalysisStatus;
  }>>([]);

  useEffect(() => {
    if (!requestId || analysis?.status === 'COMPLETED' || analysis?.status === 'FAILED') {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const status = await pollStatus(requestId);
        setAnalysis(status);

        if (status.status === 'FAILED') {
          setError(status.error || 'Analysis failed');
        }
      } catch (err) {
        setError('Failed to fetch status');
        console.error(err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [requestId, analysis]);

  const handleSubmit = async (repoUrl: string) => {
    setError(null);
    setAnalysis(null);
    setRequestId(null);
    setCurrentView('analyze');

    try {
      const response = await submitAnalysis(repoUrl);
      setRequestId(response.requestId);
      setAnalysis(response);

      // Add to history
      setHistory(prev => [{
        id: response.requestId,
        repoUrl,
        timestamp: Date.now(),
        status: response.status
      }, ...prev].slice(0, 10)); // Keep last 10
    } catch (err) {
      setError('Failed to submit analysis. Please try again.');
      console.error(err);
      setCurrentView('dashboard');
    }
  };

  const handleReset = () => {
    setRequestId(null);
    setAnalysis(null);
    setError(null);
    setCurrentView('dashboard');
  };

  const handleViewChange = (view: 'dashboard' | 'analyze' | 'results') => {
    setCurrentView(view);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-purple-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-blue-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse-slow-delayed" />
      </div>

      {/* Header */}
      <Header
        currentView={currentView}
        onViewChange={handleViewChange}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        analysisCount={history.length}
      />

      <div className="flex pt-16">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} history={history} onSelectRepo={handleSubmit} />

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
          <div className="p-6 max-w-7xl mx-auto">
            {error ? (
              <div className="max-w-2xl mx-auto">
                <div className="bg-red-950/50 backdrop-blur-sm border border-red-800/50 rounded-2xl p-8 text-center shadow-2xl">
                  <div className="w-16 h-16 mx-auto mb-4 bg-red-900/50 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-red-200 mb-2">Analysis Failed</h3>
                  <p className="text-red-300 mb-6">{error}</p>
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-200 shadow-lg hover:shadow-red-900/25"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            ) : currentView === 'dashboard' ? (
              <Dashboard
                recentAnalyses={history}
                onStartAnalysis={() => setCurrentView('analyze')}
                onSelectRepo={handleSubmit}
              />
            ) : analysis?.status === 'COMPLETED' ? (
              <div className="space-y-6">
                {/* Success Header */}
                <div className="bg-gradient-to-r from-green-950/50 to-emerald-950/50 backdrop-blur-sm border border-green-800/50 rounded-2xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-900/50 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-green-200">Analysis Complete!</h3>
                        <a
                          href={analysis.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-green-400 hover:text-green-300 underline"
                        >
                          {analysis.repoUrl}
                        </a>
                      </div>
                    </div>
                    <button
                      onClick={handleReset}
                      className="px-4 py-2 bg-green-900/50 text-green-300 rounded-xl hover:bg-green-900/70 transition-all duration-200"
                    >
                      New Analysis
                    </button>
                  </div>
                </div>

                {/* Directory Tree */}
                {analysis.directoryTree && (
                  <DirectoryTree data={analysis.directoryTree} filter="code" />
                )}

                {/* Tree Diagram */}
                {analysis.directoryTree && (
                  <TreeDiagram data={analysis.directoryTree} />
                )}

                {/* Architecture Diagram */}
                {analysis.diagram && <DiagramView data={analysis.diagram} />}

                {/* Roast Card */}
                {analysis.roast && analysis.tips && (
                  <RoastCard roast={analysis.roast} tips={analysis.tips} />
                )}
              </div>
            ) : currentView === 'analyze' ? (
              <RepoInput onSubmit={handleSubmit} onCancel={() => setCurrentView('dashboard')} />
            ) : analysis ? (
              <LoadingState message={analysis.message} progress={analysis.status} />
            ) : null}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-sm border-t border-slate-800/50 py-3 px-6 z-40">
        <div className="flex items-center justify-between text-sm text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              All Systems Operational
            </span>
            <span className="text-slate-500">|</span>
            <span>Powered by Groq AI + Llama 3.3 70B</span>
          </div>
          <div className="flex items-center gap-4">
            <span>React Flow + TailwindCSS</span>
            <span className="text-slate-500">|</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
