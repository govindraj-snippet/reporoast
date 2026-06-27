import { Zap, GitCommit, FolderOpen, Brain, Sparkles } from 'lucide-react';

interface LoadingStateProps {
  message: string;
  progress: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

const loadingSteps = [
  { icon: FolderOpen, text: 'Scanning repository structure...' },
  { icon: GitCommit, text: 'Analyzing git history...' },
  { icon: Brain, text: 'Processing with AI model...' },
  { icon: Sparkles, text: 'Generating insights...' },
];

export function LoadingState({ message, progress }: LoadingStateProps) {
  const currentStep = progress === 'PENDING' ? 0 :
                      progress === 'PROCESSING' ? 2 :
                      progress === 'COMPLETED' ? 3 : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-2xl mx-auto">
      {/* Animated loader */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full blur-2xl opacity-50 animate-pulse-slow"></div>
        <div className="relative w-32 h-32 bg-slate-900/80 backdrop-blur-sm rounded-full border-2 border-purple-500/30 flex items-center justify-center">
          <Zap className="w-16 h-16 text-purple-400 animate-pulse" />
        </div>

        {/* Orbiting dots */}
        <div className="absolute inset-0 -m-4">
          <div className="absolute top-0 left-1/2 w-3 h-3 bg-purple-500 rounded-full animate-orbit-1"></div>
          <div className="absolute top-1/4 right-0 w-2 h-2 bg-blue-500 rounded-full animate-orbit-2"></div>
          <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-cyan-500 rounded-full animate-orbit-3"></div>
          <div className="absolute top-1/4 left-0 w-2 h-2 bg-pink-500 rounded-full animate-orbit-4"></div>
        </div>
      </div>

      {/* Message */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">{message}</h2>
        <p className="text-slate-400">Please wait while we analyze your repository...</p>
      </div>

      {/* Progress steps */}
      <div className="w-full max-w-md space-y-3">
        {loadingSteps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <div
              key={index}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300 ${
                isActive ? 'bg-purple-900/20 border border-purple-700/50' :
                isCompleted ? 'bg-green-900/10 border border-green-700/30' :
                'bg-slate-800/30 border border-slate-700/30'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                isActive ? 'bg-purple-900/50' :
                isCompleted ? 'bg-green-900/50' :
                'bg-slate-800/50'
              }`}>
                {isCompleted ? (
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ) : (
                  <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400 animate-pulse' : 'text-slate-500'}`} />
                )}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  isActive ? 'text-purple-300' :
                  isCompleted ? 'text-green-300' :
                  'text-slate-500'
                }`}>
                  {step.text}
                </p>
              </div>
              {isActive && (
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce-1"></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce-2"></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce-3"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md mt-8">
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-blue-600 rounded-full transition-all duration-1000"
            style={{
              width: progress === 'PENDING' ? '25%' :
                     progress === 'PROCESSING' ? '75%' :
                     progress === 'COMPLETED' ? '100%' : '0%'
            }}
          />
        </div>
      </div>
    </div>
  );
}
