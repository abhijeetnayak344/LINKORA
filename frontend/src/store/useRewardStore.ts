import { create } from 'zustand';
import { RewardTransaction, Challenge, Achievement, LeaderboardEntry, UserRewardBalance } from '../types';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

interface RewardState {
  balance: UserRewardBalance | null;
  transactions: RewardTransaction[];
  challenges: Challenge[];
  achievements: Achievement[];
  leaderboard: LeaderboardEntry[];
  userRank: number | string;
  isLoading: boolean;
  celebration: { isOpen: boolean; points: number; title: string; message: string } | null;

  loadDashboard: () => Promise<void>;
  claimDailyStreak: () => Promise<{ streak: number; awarded: boolean; points: number }>;
  triggerCelebration: (points: number, title: string, message: string) => void;
  closeCelebration: () => void;
}

export const useRewardStore = create<RewardState>((set, get) => ({
  balance: null,
  transactions: [],
  challenges: [],
  achievements: [],
  leaderboard: [],
  userRank: '--',
  isLoading: false,
  celebration: null,

  loadDashboard: async () => {
    set({ isLoading: true });
    try {
      const res: any = await api.get('/rewards/dashboard');
      const data = res.data;
      set({
        balance: data.balance,
        transactions: data.recentTransactions || [],
        challenges: data.challenges || [],
        achievements: data.achievements || [],
        leaderboard: data.leaderboard || [],
        userRank: data.userRank || '--',
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  claimDailyStreak: async () => {
    const res: any = await api.post('/rewards/streak/claim');
    const result = res.data;
    if (result.awarded) {
      get().triggerCelebration(result.points, `🔥 Day ${result.streak} Streak Claimed!`, `You earned ${result.points} bonus LINKORA points for keeping your daily engagement streak alive!`);
      await get().loadDashboard();
    }
    return result;
  },

  triggerCelebration: (points, title, message) => {
    set({ celebration: { isOpen: true, points, title, message } });
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981'],
      });
    } catch {}
  },

  closeCelebration: () => {
    set({ celebration: null });
  },
}));
