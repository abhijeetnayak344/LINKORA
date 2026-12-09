import { create } from 'zustand';
import {
  RewardTransaction,
  Challenge,
  Achievement,
  LeaderboardEntry,
  UserRewardBalance,
  RewardItem,
  RewardRedemption,
} from '../types';
import { api } from '../services/api';
import { useAuthStore } from './useAuthStore';
import confetti from 'canvas-confetti';

interface RewardState {
  balance: UserRewardBalance | null;
  transactions: RewardTransaction[];
  challenges: Challenge[];
  achievements: Achievement[];
  leaderboard: LeaderboardEntry[];
  userRank: number | string;
  storeItems: RewardItem[];
  redemptions: RewardRedemption[];
  isLoading: boolean;
  isRedeeming: boolean;
  celebration: { isOpen: boolean; points: number; title: string; message: string } | null;

  loadDashboard: () => Promise<void>;
  loadStore: () => Promise<void>;
  claimDailyStreak: () => Promise<{ streak: number; awarded: boolean; points: number }>;
  redeemItem: (itemId: string, shippingNote?: string) => Promise<{
    redemption: RewardRedemption;
    currentBalance: number;
    totalSpent: number;
    pointsSpent: number;
    itemTitle: string;
  }>;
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
  storeItems: [],
  redemptions: [],
  isLoading: false,
  isRedeeming: false,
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

  loadStore: async () => {
    set({ isLoading: true });
    try {
      const res: any = await api.get('/rewards/store');
      const data = res.data;
      set({
        storeItems: data.items || [],
        redemptions: data.redemptions || [],
        balance: data.balance || get().balance,
        isLoading: false,
      });
      if (data.balance) {
        useAuthStore.getState().updateRewardBalance(data.balance.currentBalance, data.balance.level);
      }
    } catch {
      set({ isLoading: false });
    }
  },

  claimDailyStreak: async () => {
    const res: any = await api.post('/rewards/streak/claim');
    const result = res.data;
    if (result.awarded) {
      get().triggerCelebration(
        result.points,
        `🔥 Day ${result.streak} Streak Claimed!`,
        `You earned ${result.points} bonus LINKORA points for keeping your daily engagement streak alive!`
      );
      await get().loadDashboard();
    }
    return result;
  },

  redeemItem: async (itemId, shippingNote) => {
    set({ isRedeeming: true });
    try {
      const res: any = await api.post('/rewards/redeem', { itemId, shippingNote });
      const data = res.data;
      useAuthStore.getState().updateRewardBalance(data.currentBalance);
      get().triggerCelebration(
        data.pointsSpent,
        `🎁 Reward Redeemed!`,
        `${data.itemTitle} is confirmed! Voucher code: ${data.redemption.redemptionCode}`
      );
      await get().loadStore();
      set({ isRedeeming: false });
      return data;
    } catch (err) {
      set({ isRedeeming: false });
      throw err;
    }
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
