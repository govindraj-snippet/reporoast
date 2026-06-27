import { useState } from 'react';
import { Github, X, Sparkles, ArrowRight } from 'lucide-react';

interface RepoInputProps {
  onSubmit: (repoUrl: string) => void;
  onCancel?: () => void;
}

export function RepoInput({ onSubmit, onCancel }: RepoInputProps) {
  const [repoUrl, setRepoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = repoUrl.trim();
    if (!trimmed) {
      setError('Please enter a repository URL');
      return;
    }

    // Basic GitHub URL validation
    const githubRegex = /github\.com\/[\w-]+\/[\w.-]+/;
    if (!githubRegex.test(trimmed)) {
      setError('Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repo)');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      await onSubmit(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleClick = (sample: string) => {
    setRepoUrl(sample);
    setError('');
  };

  const sampleRepos = [
    { name: 'React', url: 'https://github.com/facebook/react', icon: '⚛️' },
    { name: 'Vue.js', url: 'https://github.com/vuejs/core', icon: '💚' },
    { name: 'Next.js', url: 'https://github.com/vercel/next.js', icon: '▲' },
  ];

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Cancel button */}
      {onCancel && (
        <button
          onClick={onCancel}
          className="mb-4 px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all duration-200 flex items-center gap-2"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
      )}

      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-3xl p-8 md:p-12 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl mb-4 shadow-xl shadow-purple-900/30">
            <Github className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Analyze a Repository</h2>
          <p className="text-slate-400 max-w-md mx-auto">
            Enter a GitHub repository URL to get AI-powered insights, architecture diagrams, and code quality analysis
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => {
                setRepoUrl(e.target.value);
                setError('');
              }}
              placeholder="https://github.com/owner/repo"
              className={`w-full px-6 py-4 bg-slate-800/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                error
                  ? 'border-red-500/50 focus:ring-red-500/50'
                  : 'border-slate-700/50 focus:ring-purple-500/50 focus:border-purple-500/50'
              }`}
              disabled={isLoading}
            />
            {error && (
              <p className="absolute -bottom-6 left-0 text-sm text-red-400">{error}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !repoUrl.trim()}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed transition-all duration-200 shadow-xl shadow-purple-900/30 flex items-center justify-center gap-3 group"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Start Analysis
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Sample repos */}
        <div className="mt-8">
          <p className="text-sm text-slate-500 mb-4 text-center">Try popular repositories:</p>
          <div className="flex flex-wrap justify-center gap-3">
            {sampleRepos.map((repo) => (
              <button
                key={repo.name}
                onClick={() => handleSampleClick(repo.url)}
                className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 text-slate-300 rounded-xl hover:bg-slate-700/50 hover:border-slate-600/50 hover:text-white transition-all duration-200 flex items-center gap-2"
                disabled={isLoading}
              >
                <span className="text-lg">{repo.icon}</span>
                {repo.name}
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="mt-8 pt-8 border-t border-slate-800/50">
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-slate-800/30 rounded-xl">
              <div className="w-10 h-10 bg-purple-900/50 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <p className="text-sm text-slate-300">AI Analysis</p>
              <p className="text-xs text-slate-500 mt-1">Powered by Llama 3.3</p>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-xl">
              <div className="w-10 h-10 bg-blue-900/50 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Github className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-sm text-slate-300">GitHub Integration</p>
              <p className="text-xs text-slate-500 mt-1">Any public repository</p>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-xl">
              <div className="w-10 h-10 bg-green-900/50 rounded-lg flex items-center justify-center mx-auto mb-2">
                <span className="text-green-400 font-bold">~30s</span>
              </div>
              <p className="text-sm text-slate-300">Fast Results</p>
              <p className="text-xs text-slate-500 mt-1">Average processing time</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
