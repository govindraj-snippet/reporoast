import { Loader2 } from 'lucide-react';

interface LoadingRoastProps {
  message: string;
}

export function LoadingRoast({ message }: LoadingRoastProps) {
  const roastMessages = [
    "Examining your code quality... 👀",
    "Counting the TODO comments... 📝",
    "Judging your variable names... 🤔",
    "Analyzing your commit history... 😅",
    "Checking for console.log statements... 🔍",
    "Preparing the roast... 🔥",
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-16 h-16 text-orange-500 animate-spin mb-6" />
          <h3 className="text-xl font-bold text-white mb-2">{message}</h3>
          <p className="text-gray-400 text-center">
            We're analyzing your repository structure and generating witty roasts...
          </p>

          <div className="mt-8 space-y-2 text-sm text-gray-500">
            {roastMessages.map((msg, i) => (
              <p key={i} className="animate-pulse" style={{ animationDelay: `${i * 0.5}s` }}>
                {msg}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
