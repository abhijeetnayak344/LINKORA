import React, { useEffect } from 'react';
import { useRewardStore } from '../../store/useRewardStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useServerStore } from '../../store/useServerStore';
import { Sparkles, Flame, Trophy, Award, TrendingUp, Clock, ShieldCheck, Gift } from 'lucide-react';

export const RewardDashboard: React.FC = () => {
  const {
    balance,
    transactions,
    challenges,
    achievements,
    leaderboard,
    userRank,
    isLoading,
    loadDashboard,
    claimDailyStreak,
  } = useRewardStore();

  const { user } = useAuthStore();

  useEffect(() => {
    loadDashboard();
  }, []);

  const currentLevel = balance?.level || 1;
  const currentXp = balance?.xp || 0;
  // Next level threshold: (level)^2 * 100
  const nextLevelXp = Math.pow(currentLevel, 2) * 100;
  const prevLevelXp = Math.pow(currentLevel - 1, 2) * 100;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((currentXp - prevLevelXp) / (nextLevelXp - prevLevelXp)) * 100))
  );

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] overflow-y-auto p-6 space-y-6 select-none z-10">
      {/* Top Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/60 via-indigo-900/40 to-fuchsia-900/40 border border-purple-500/20 p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-purple-400 font-bold text-xs tracking-wider uppercase mb-1">
              <Sparkles className="w-4 h-4" />
              <span>LINKORA Engagement Rewards Ecosystem</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Connect More. Earn Together.
            </h1>
            <p className="text-sm text-gray-300 mt-2 max-w-xl leading-relaxed">
              Every genuine message, emoji reaction, daily streak, and community participation is verified by our anti-abuse engine and recorded on your personal reward ledger.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            {/* Redeem Store Quick CTA */}
            <button
              onClick={() => useServerStore.getState().setActiveView('redeem')}
              className="bg-gradient-to-br from-pink-600/30 to-purple-600/30 hover:from-pink-600/45 hover:to-purple-600/45 border border-pink-500/40 rounded-2xl p-5 flex flex-col items-center justify-center min-w-[190px] shadow-xl transition transform hover:scale-[1.02]"
            >
              <Gift className="w-7 h-7 text-pink-300 mb-1.5" />
              <div className="text-sm font-black text-white">Redeem Store</div>
              <div className="text-[11px] text-pink-200/80 text-center mt-0.5">
                Girls&apos; &amp; Men&apos;s Rewards →
              </div>
            </button>

            {/* Daily Streak Card */}
            <div className="bg-[#151C30]/80 backdrop-blur-md border border-amber-500/30 rounded-2xl p-5 flex flex-col items-center min-w-[200px] shadow-xl">
              <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-sm mb-1">
                <Flame className="w-5 h-5 fill-amber-500" />
                <span>{balance?.currentStreak || 1}-Day Streak</span>
              </div>
              <div className="text-[11px] text-gray-400 text-center mb-3">
                Check in daily to scale your multiplier!
              </div>
              <button
                onClick={() => claimDailyStreak()}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-black font-extrabold text-xs py-2 px-4 rounded-xl shadow-lg transition transform hover:scale-105"
              >
                Claim Today&apos;s Bonus
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Points Balance */}
        <div className="bg-[#111625] border border-white/5 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="text-xs font-semibold text-gray-400">Personal Points Balance</div>
          <div className="text-3xl font-black text-white mt-2 flex items-center space-x-2">
            <span>{balance?.currentBalance || 0}</span>
            <span className="text-xs text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded-full">
              PTS
            </span>
          </div>
          <div className="text-[11px] text-gray-500 mt-2">
            Total Earned: {balance?.totalEarned || 0} pts
          </div>
        </div>

        {/* Level & XP */}
        <div className="bg-[#111625] border border-white/5 rounded-2xl p-5 shadow-lg relative overflow-hidden md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-gray-400">Vanguard Level Progress</div>
            <span className="text-xs font-bold text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full">
              Level {currentLevel}
            </span>
          </div>
          {/* Progress bar */}
          <div className="mt-3">
            <div className="h-3 w-full bg-[#181F38] rounded-full overflow-hidden p-0.5 border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-400 mt-2">
              <span>{currentXp} XP</span>
              <span>{nextLevelXp} XP (Next Level)</span>
            </div>
          </div>
        </div>

        {/* Global Rank */}
        <div className="bg-[#111625] border border-white/5 rounded-2xl p-5 shadow-lg">
          <div className="text-xs font-semibold text-gray-400">Global Leaderboard Rank</div>
          <div className="text-3xl font-black text-white mt-2 flex items-center space-x-2">
            <Trophy className="w-7 h-7 text-amber-400" />
            <span>#{userRank}</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-2 flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Top Tier Contributor</span>
          </div>
        </div>
      </div>

      {/* Challenges & Quests */}
      <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Active Daily & Weekly Quests</h2>
          </div>
          <span className="text-xs text-gray-400 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Resets Midnight</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {challenges.map((ch) => {
            const isCompleted = ch.isCompleted;
            const progress = ch.userProgress || 0;
            const pct = Math.min(100, Math.round((progress / ch.targetCount) * 100));

            return (
              <div
                key={ch.id}
                className={`p-4 rounded-2xl border transition ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-white'
                    : 'bg-[#151C30] border-white/5 hover:border-purple-500/30'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                    {ch.durationType}
                  </span>
                  <span className="text-xs font-extrabold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    +{ch.rewardPoints} PTS
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white mt-2">{ch.title}</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">{ch.description}</p>

                {/* Progress */}
                <div className="mt-4">
                  <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>
                      {progress} / {ch.targetCount}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#181F38] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-purple-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements Gallery */}
      <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center space-x-2 mb-4">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">Achievement Badges</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 rounded-2xl border text-center transition flex flex-col items-center ${
                ach.isUnlocked
                  ? 'bg-purple-950/20 border-purple-500/40 shadow-lg shadow-purple-500/10'
                  : 'bg-[#151C30]/50 border-white/5 opacity-50'
              }`}
            >
              <div className="text-3xl mb-2">{ach.icon}</div>
              <div className="font-bold text-xs text-white truncate w-full">{ach.name}</div>
              <div className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                {ach.description}
              </div>
              <div className="mt-2 text-[10px] font-extrabold text-amber-400">
                +{ach.pointsValue} PTS
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two columns: Leaderboard & Recent Transactions Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Leaderboard */}
        <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>Vanguard Leaderboard</span>
            </h2>
            <span className="text-xs text-gray-400">Top 10 Worldwide</span>
          </div>

          <div className="space-y-2">
            {leaderboard.map((entry) => {
              const isCurrentUser = entry.userId === user?.id;
              return (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                    isCurrentUser
                      ? 'bg-purple-600/20 border border-purple-500/30'
                      : 'bg-[#151C30] hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span
                      className={`w-6 text-center font-black text-sm ${
                        entry.rank === 1
                          ? 'text-amber-400'
                          : entry.rank === 2
                          ? 'text-gray-300'
                          : entry.rank === 3
                          ? 'text-amber-600'
                          : 'text-gray-500'
                      }`}
                    >
                      #{entry.rank}
                    </span>
                    <img
                      src={entry.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${entry.username}`}
                      alt={entry.username}
                      className="w-8 h-8 rounded-full bg-[#181F38] object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-white">
                        {entry.displayName}{' '}
                        {isCurrentUser && <span className="text-purple-400">(You)</span>}
                      </div>
                      <div className="text-[10px] text-gray-400">Level {entry.level}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-black text-amber-400">{entry.points} pts</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Ledger Transactions */}
        <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Verified Points Ledger</span>
            </h2>
            <span className="text-xs text-gray-400">ACID Audited</span>
          </div>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#151C30] border border-white/5 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{tx.description}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {new Date(tx.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  {tx.amount < 0 ? (
                    <span className="font-extrabold text-rose-400">{tx.amount} PTS</span>
                  ) : (
                    <span className="font-extrabold text-emerald-400">+{tx.amount} PTS</span>
                  )}
                  <div className="text-[10px] text-gray-400">Bal: {tx.balanceAfter}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
