import { Flame, Lightbulb, Share2, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface RoastCardProps {
  roast: string;
  tips: string[];
  repoUrl?: string;
}

export function RoastCard({ roast, tips, repoUrl }: RoastCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = `RepoRadar Analysis for ${repoUrl}\n\nRoast:\n${roast}\n\nTips:\n${tips.map((t, i) => `${i + 1}. ${t}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Roast Section */}
      <div className="bg-gradient-to-br from-orange-950/50 to-red-950/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-orange-800/50 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-orange-500/10 to-transparent rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-900/50 rounded-xl flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-400" />
              </div>
              AI Analysis
            </h3>
            <button
              onClick={handleCopy}
              className="p-2 hover:bg-orange-900/30 rounded-lg transition-colors group"
              title="Copy analysis"
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-400" />
              ) : (
                <Copy className="w-5 h-5 text-orange-400 group-hover:text-orange-300" />
              )}
            </button>
          </div>

          <blockquote className="text-lg text-orange-100/90 italic leading-relaxed bg-orange-950/30 rounded-xl p-6 border border-orange-800/30">
            "{roast}"
          </blockquote>
        </div>
      </div>

      {/* Tips Section */}
      <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-slate-800/50">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-900/50 rounded-xl flex items-center justify-center">
              <Lightbulb className="w-6 h-6 text-yellow-400" />
            </div>
            Improvement Suggestions
          </h3>
          <span className="px-3 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-sm font-medium">
            {tips.length} recommendations
          </span>
        </div>

        <ul className="space-y-4">
          {tips.map((tip, index) => (
            <li
              key={index}
              className="flex items-start gap-4 p-4 bg-slate-800/30 rounded-xl border border-slate-700/30 hover:bg-slate-800/50 hover:border-slate-700/50 transition-all duration-200"
            >
              <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-yellow-600 to-orange-600 text-white rounded-lg flex items-center justify-center font-bold text-sm shadow-lg">
                {index + 1}
              </span>
              <span className="text-slate-300 pt-1 flex-1">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-xl hover:from-orange-700 hover:to-red-700 transition-all duration-200 shadow-xl shadow-orange-900/30 flex items-center gap-2 group"
        >
          <Flame className="w-5 h-5 group-hover:scale-110 transition-transform" />
          Analyze Another Repo
        </button>

        <button
          onClick={handleCopy}
          className="px-6 py-3 bg-slate-800/50 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 hover:text-white transition-all duration-200 border border-slate-700/50 flex items-center gap-2"
        >
          <Copy className="w-5 h-5" />
          {copied ? 'Copied!' : 'Copy Results'}
        </button>
      </div>

      {/* Share Section */}
      <div className="bg-gradient-to-r from-purple-950/30 to-blue-950/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-800/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-900/50 rounded-xl flex items-center justify-center">
              <Share2 className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-white font-medium">Share this analysis</p>
              <p className="text-sm text-slate-400">Let others see the insights</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-colors text-sm font-medium">
            Share Link
          </button>
        </div>
      </div>
    </div>
  );
}
