import React from 'react';
import { useRewardStore } from '../../store/useRewardStore';
import { Sparkles, Trophy, X } from 'lucide-react';

export const RewardCelebrationModal: React.FC = () => {
  const { celebration, closeCelebration } = useRewardStore();

  if (!celebration || !celebration.isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-[#181F38] to-[#111625] border border-amber-500/40 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4 relative">
        <button
          onClick={closeCelebration}
          className="absolute right-4 top-4 text-gray-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-purple-600 flex items-center justify-center mx-auto shadow-xl shadow-amber-500/30">
          <Trophy className="w-8 h-8 text-white" />
        </div>

        <h3 className="text-xl font-black text-white">{celebration.title}</h3>
        <p className="text-xs text-gray-300 leading-relaxed">{celebration.message}</p>

        <div className="py-3 px-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl inline-block">
          <span className="text-2xl font-black text-amber-400">+{celebration.points} PTS</span>
        </div>

        <div>
          <button
            onClick={closeCelebration}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition"
          >
            Awesome, Keep Earning!
          </button>
        </div>
      </div>
    </div>
  );
};
