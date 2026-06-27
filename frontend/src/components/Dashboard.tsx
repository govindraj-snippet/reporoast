import {
  Github,
  TrendingUp,
  Code,
  Zap,
  Shield,
  BarChart3,
  ArrowRight,
  CheckCircle,
  Sparkles,
  FolderTree,
  Brain,
  Clock
} from 'lucide-react';

interface DashboardProps {
  recentAnalyses: Array<{
    id: string;
    repoUrl: string;
    timestamp: number;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  }>;
  onStartAnalysis: () => void;
  onSelectRepo: (repoUrl: string) => void;
}

export function Dashboard({ recentAnalyses, onStartAnalysis, onSelectRepo }: DashboardProps) {
  const features = [
    {
      icon: FolderTree,
      title: 'Complete Directory Visualization',
      description: 'View entire repository structure with interactive tree diagrams',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced code review using Groq AI and Llama 3.3 70B',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Zap,
      title: 'Instant Results',
      description: 'Fast analysis with real-time progress updates',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Shield,
      title: 'Architecture Detection',
      description: 'Automatic identification of patterns and components',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  const sampleRepos = [
    { url: 'https://github.com/facebook/react', name: 'React', description: 'A JavaScript library for building user interfaces', stars: '220k' },
    { url: 'https://github.com/vuejs/vue', name: 'Vue.js', description: 'Progressive JavaScript framework', stars: '205k' },
    { url: 'https://github.com/tailwindlabs/tailwindcss', name: 'Tailwind CSS', description: 'Rapid UI development utility framework', stars: '78k' },
  ];

  const stats = [
    { label: 'Repositories Analyzed', value: recentAnalyses.filter(r => r.status === 'COMPLETED').length, icon: BarChart3 },
    { label: 'Code Files Processed', value: '1.2K+', icon: Code },
    { label: 'Analysis Time', value: '~30s', icon: Clock },
    { label: 'Accuracy Rate', value: '98%', icon: TrendingUp },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900/50 to-slate-950/50 backdrop-blur-sm border border-slate-800/50 rounded-3xl p-8 md:p-12 shadow-2xl">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-500/10 to-transparent rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-purple-900/30">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">Welcome to RepoRadar</h1>
              <p className="text-slate-400 mt-1">AI-Powered Code Analysis Platform</p>
            </div>
          </div>

          <p className="text-lg text-slate-300 mb-8 max-w-2xl">
            Analyze any GitHub repository with advanced AI. Get detailed architecture diagrams, code quality insights, and actionable improvement suggestions in seconds.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={onStartAnalysis}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-xl shadow-purple-900/30 flex items-center gap-2 group"
            >
              <Zap className="w-5 h-5" />
              Start New Analysis
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button className="px-6 py-3 bg-slate-800/50 text-slate-300 rounded-xl font-medium hover:bg-slate-800 transition-all duration-200 border border-slate-700/50 flex items-center gap-2">
              <Code className="w-5 h-5" />
              View Documentation
            </button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all duration-200 group"
            >
              <div className="w-12 h-12 bg-slate-800/50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-slate-700/50 transition-colors">
                <Icon className="w-6 h-6 text-purple-400" />
              </div>
              <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-sm text-slate-400">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Features Section */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-purple-400" />
          Powerful Features
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all duration-200 hover:shadow-xl hover:shadow-slate-900/20"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sample Repositories */}
      {recentAnalyses.length === 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-400" />
            Popular Repositories to Analyze
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {sampleRepos.map((repo, index) => (
              <button
                key={index}
                onClick={() => onSelectRepo(repo.url)}
                className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all duration-200 text-left group hover:shadow-xl hover:shadow-slate-900/20"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-slate-800/50 rounded-xl flex items-center justify-center group-hover:bg-slate-700/50 transition-colors">
                    <Github className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white truncate">{repo.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {repo.stars} stars
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mb-4 line-clamp-2">{repo.description}</p>
                <div className="flex items-center text-purple-400 text-sm font-medium group-hover:text-purple-300 transition-colors">
                  Analyze Now
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {recentAnalyses.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Clock className="w-6 h-6 text-purple-400" />
            Recent Activity
          </h2>
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl overflow-hidden">
            {recentAnalyses.slice(0, 5).map((analysis, index) => (
              <button
                key={index}
                onClick={() => onSelectRepo(analysis.repoUrl)}
                className="w-full p-4 flex items-center gap-4 hover:bg-slate-800/30 transition-colors border-b border-slate-800/50 last:border-b-0"
              >
                <div className={`w-3 h-3 rounded-full ${
                  analysis.status === 'COMPLETED' ? 'bg-green-500' :
                  analysis.status === 'FAILED' ? 'bg-red-500' :
                  'bg-yellow-500 animate-pulse'
                }`} />
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-medium text-slate-300 truncate">{analysis.repoUrl}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(analysis.timestamp).toLocaleString()}
                  </p>
                </div>
                <CheckCircle className="w-5 h-5 text-slate-600" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 backdrop-blur-sm border border-purple-800/30 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-3">Ready to Analyze Your Code?</h2>
        <p className="text-slate-400 mb-6 max-w-2xl mx-auto">
          Get instant insights into your repository's architecture, code quality, and potential improvements.
        </p>
        <button
          onClick={onStartAnalysis}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-xl shadow-purple-900/30"
        >
          Start Analysis
        </button>
      </div>
    </div>
  );
}
