import React, { useState, useEffect } from 'react';
import { useCoupleStore } from '../../store/useCoupleStore';
import { useAuthStore } from '../../store/useAuthStore';
import { api } from '../../services/api';
import { Heart, Sparkles, Flame, Shield, Calendar, UserPlus, Check, X, LogOut, Award } from 'lucide-react';

export const CoupleModeView: React.FC = () => {
  const { couple, loadCoupleProfile, sendInvite, respondInvite, unlink } = useCoupleStore();
  const { user } = useAuthStore();

  const [partnerUsername, setPartnerUsername] = useState('');
  const [coupleName, setCoupleName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    loadCoupleProfile();
  }, []);

  const handleSendInvite = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!partnerUsername.trim()) return;

    try {
      // Find user by username
      const searchRes: any = await api.get(`/users/search?q=${partnerUsername.trim()}`);
      const found = searchRes.data?.[0];
      if (!found) {
        setErrorMsg(`User "@${partnerUsername}" not found.`);
        return;
      }

      await sendInvite(found.id, coupleName || `${user?.username} & ${found.username} ✨`);
      setSuccessMsg('Invitation sent! Waiting for your partner to accept.');
      setPartnerUsername('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send invite.');
    }
  };

  const calculateDaysTogether = (anniversary?: string) => {
    if (!anniversary) return 1;
    const diff = Date.now() - new Date(anniversary).getTime();
    return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] overflow-y-auto p-6 space-y-6 select-none z-10">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-950/50 via-purple-950/40 to-indigo-950/40 border border-rose-500/30 p-8 shadow-2xl">
        <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs tracking-wider uppercase mb-1">
          <Heart className="w-4 h-4 fill-rose-500" />
          <span>LINKORA Couple Mode & Shared Milestones</span>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          Earn Together. Grow Together.
        </h1>
        <p className="text-sm text-gray-300 mt-2 max-w-2xl leading-relaxed">
          Link with your romantic partner or close companion. Unlock shared milestones, maintain joint streaks, and celebrate combined achievements—with strict end-to-end privacy guarantees.
        </p>

        {/* Privacy badge */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3.5 py-2 rounded-2xl w-fit">
          <Shield className="w-4 h-4 flex-shrink-0" />
          <span>Privacy Guaranteed: Personal points remain strictly separate. Private chats are NEVER shared or exposed.</span>
        </div>
      </div>

      {/* If already in active couple */}
      {couple && couple.status === 'ACTIVE' ? (
        <div className="space-y-6">
          {/* Main Couple Profile Card */}
          <div className="bg-[#111625] border border-rose-500/20 rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/5">
              {/* Couple Avatars */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center -space-x-4">
                  <img
                    src={user?.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username}`}
                    alt="You"
                    className="w-16 h-16 rounded-full border-2 border-purple-500 bg-[#181F38] object-cover"
                  />
                  <div className="w-8 h-8 rounded-full bg-rose-600 flex items-center justify-center text-white z-10 shadow-lg">
                    <Heart className="w-4 h-4 fill-white" />
                  </div>
                  <img
                    src={couple.partner.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${couple.partner.username}`}
                    alt={couple.partner.username}
                    className="w-16 h-16 rounded-full border-2 border-rose-500 bg-[#181F38] object-cover"
                  />
                </div>

                <div>
                  <h2 className="text-xl font-black text-white">{couple.coupleName}</h2>
                  <div className="text-xs text-gray-400 mt-0.5 flex items-center space-x-2">
                    <span className="text-rose-400 font-semibold">@{couple.partner.username}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-500" />
                      <span>{calculateDaysTogether(couple.anniversaryDate)} Days Together</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Unlink Action */}
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to unlink Couple Mode? Both users can unlink at any time.')) {
                    unlink(couple.id);
                  }
                }}
                className="text-xs text-rose-400 hover:text-white hover:bg-rose-600/20 px-3.5 py-2 rounded-xl transition flex items-center space-x-1.5 border border-rose-500/20"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Unlink Couple</span>
              </button>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-[#151C30] border border-white/5 rounded-2xl p-4">
                <div className="text-xs text-gray-400">Couple Synergy Streak</div>
                <div className="text-2xl font-black text-amber-400 mt-1 flex items-center space-x-2">
                  <Flame className="w-6 h-6 fill-amber-400" />
                  <span>{couple.coupleStreak} Days</span>
                </div>
                <div className="text-[11px] text-gray-500 mt-1">Multiplier active for both</div>
              </div>

              <div className="bg-[#151C30] border border-white/5 rounded-2xl p-4">
                <div className="text-xs text-gray-400">Combined Eligible Points</div>
                <div className="text-2xl font-black text-white mt-1 flex items-center space-x-2">
                  <Sparkles className="w-6 h-6 text-purple-400" />
                  <span>{couple.combinedPoints} PTS</span>
                </div>
                <div className="text-[11px] text-purple-400 mt-1">Target: 10,000 pts milestone</div>
              </div>

              <div className="bg-[#151C30] border border-white/5 rounded-2xl p-4">
                <div className="text-xs text-gray-400">Partner Presence</div>
                <div className="text-base font-bold text-white mt-1 flex items-center space-x-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      couple.partner.presence === 'ONLINE' ? 'bg-emerald-500' : 'bg-gray-500'
                    }`}
                  />
                  <span>{couple.partner.presence}</span>
                </div>
                <div className="text-[11px] text-gray-400 mt-1">{couple.partner.displayName}</div>
              </div>
            </div>
          </div>

          {/* Shared Milestones & Achievements */}
          <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Award className="w-5 h-5 text-rose-400" />
              <span>Shared Couple Milestones</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 flex items-start space-x-3">
                <div className="text-3xl">💖</div>
                <div>
                  <h4 className="font-bold text-sm text-white">Soulmate Connection</h4>
                  <p className="text-xs text-gray-400 mt-1">Successfully connected via Couple Mode with mutual consent.</p>
                  <span className="text-[11px] font-bold text-emerald-400 mt-2 block">✓ Achieved (+150 PTS awarded)</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#151C30] border border-white/5 flex items-start space-x-3">
                <div className="text-3xl">🌟</div>
                <div>
                  <h4 className="font-bold text-sm text-white">10,000 Combined Points Milestone</h4>
                  <p className="text-xs text-gray-400 mt-1">Achieve 10,000 eligible combined points through genuine engagement.</p>
                  <div className="mt-3">
                    <div className="h-2 w-full bg-[#181F38] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.round((couple.combinedPoints / 10000) * 100))}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {couple.combinedPoints} / 10,000 pts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : couple && couple.status === 'PENDING' ? (
        /* Pending Invitation State */
        <div className="bg-[#111625] border border-purple-500/30 rounded-3xl p-8 max-w-lg mx-auto text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
            <Heart className="w-8 h-8 fill-rose-500 animate-pulse" />
          </div>

          {couple.isSender ? (
            <div>
              <h3 className="text-xl font-bold text-white">Invitation Pending</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                You invited <strong className="text-white">@{couple.partner.username}</strong> to activate Couple Mode.
                Awaiting their mutual consent to link profiles!
              </p>
              <button
                onClick={() => unlink(couple.id)}
                className="mt-4 text-xs text-rose-400 hover:text-white"
              >
                Cancel Invitation
              </button>
            </div>
          ) : (
            <div>
              <h3 className="text-xl font-bold text-white">Couple Mode Invitation Received!</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                <strong className="text-white">@{couple.partner.username}</strong> ({couple.partner.displayName}) invited you to activate Couple Mode and earn shared milestones together!
              </p>
              <div className="flex justify-center space-x-3 mt-6">
                <button
                  onClick={() => respondInvite(couple.id, false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 text-gray-300 rounded-xl text-xs font-semibold"
                >
                  Decline
                </button>
                <button
                  onClick={() => respondInvite(couple.id, true)}
                  className="px-6 py-2 bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold shadow-lg"
                >
                  Accept & Activate
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Send New Couple Invitation */
        <div className="bg-[#111625] border border-white/10 rounded-3xl p-8 max-w-xl mx-auto shadow-2xl space-y-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400 mb-3">
              <UserPlus className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white">Activate Couple Mode</h3>
            <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
              Enter your partner's LINKORA username. Once they accept your invitation, your shared relationship dashboard and streak bonus will activate!
            </p>
          </div>

          {errorMsg && (
            <div className="bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-xl">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs p-3 rounded-xl">
              {successMsg}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Partner's Username</label>
              <input
                type="text"
                value={partnerUsername}
                onChange={(e) => setPartnerUsername(e.target.value)}
                placeholder="e.g. maya"
                className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Couple Name (Optional)</label>
              <input
                type="text"
                value={coupleName}
                onChange={(e) => setCoupleName(e.target.value)}
                placeholder="e.g. Starlight Duo ✨"
                className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <button
              onClick={handleSendInvite}
              disabled={!partnerUsername.trim()}
              className="w-full bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg transition transform hover:scale-102"
            >
              Send Partner Invitation
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
