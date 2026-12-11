import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../services/api';
import { Avatar } from '../components/common/Avatar';
import { ArrowRight, Heart, MessageCircle, Gift, Eye, EyeOff, KeyRound, UserPlus, Link2 } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, register, error: authError } = useAuthStore();
  const [inviteCode, setInviteCode] = useState<string>(() => {
    const param = new URLSearchParams(window.location.search).get('invite') || '';
    if (param) localStorage.setItem('linkora_pending_invite', param);
    return param || localStorage.getItem('linkora_pending_invite') || '';
  });
  const [inviterPreview, setInviterPreview] = useState<{
    username: string;
    displayName: string;
    avatarUrl?: string;
  } | null>(null);
  const [isRegister, setIsRegister] = useState<boolean>(() =>
    Boolean(new URLSearchParams(window.location.search).get('invite'))
  );

  useEffect(() => {
    if (!inviteCode) return;
    api
      .get(`/auth/invite/${encodeURIComponent(inviteCode)}`)
      .then((res: any) => setInviterPreview(res.data))
      .catch(() => {
        setInviterPreview(null);
      });
  }, [inviteCode]);

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setIsSubmitting(true);

    try {
      if (isRegister) {
        const cleanUser = username.trim().replace(/^@+/, '').replace(/\s+/g, '_');
        if (cleanUser.length < 2) {
          throw new Error('User ID must be at least 2 characters');
        }
        if (password.length < 4) {
          throw new Error('Password must be at least 4 characters');
        }
        const resolvedEmail = email.trim() || `${cleanUser.toLowerCase()}@linkora.user`;
        await register({
          email: resolvedEmail,
          username: cleanUser,
          password,
          displayName: displayName.trim() || cleanUser,
          inviteCode: inviteCode || undefined,
        });
      } else {
        await login({
          emailOrUsername: loginIdentifier.trim(),
          password,
          inviteCode: inviteCode || undefined,
        });
      }
    } catch (err: any) {
      setLocalError(err.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const loginDemoAccount = async (accountType: 'admin' | 'alex' | 'maya') => {
    setIsSubmitting(true);
    setLocalError('');
    try {
      if (accountType === 'admin') {
        await login({ emailOrUsername: 'admin@linkora.io', password: 'password123' });
      } else if (accountType === 'alex') {
        await login({ emailOrUsername: 'alex@linkora.io', password: 'password123' });
      } else if (accountType === 'maya') {
        await login({ emailOrUsername: 'maya@linkora.io', password: 'password123' });
      }
    } catch (err: any) {
      setLocalError(err.message || 'Demo login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#07090E] flex flex-col md:flex-row items-center justify-center p-4 selection:bg-purple-600 selection:text-white select-none relative overflow-hidden">
      {/* Background glowing violet ambient orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-fuchsia-600/15 rounded-full blur-[128px] pointer-events-none" />

      {/* Left Feature Showcase (Desktop) */}
      <div className="hidden lg:flex flex-col justify-center max-w-lg p-8 z-10 space-y-6 mr-12">
        <div className="flex items-center space-x-3">
          <img src="/linkora-logo.svg" alt="LINKORA" className="w-12 h-12 rounded-2xl shadow-xl shadow-purple-500/30" />
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">LINKORA</h1>
            <p className="text-xs text-purple-400 font-extrabold uppercase tracking-widest">WhatsApp Chat • Discord Theme • Earn & Redeem</p>
          </div>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed">
          Chat like WhatsApp inside a sleek Discord dark theme. Connect with anyone using your custom ID &amp; password, share 24h status stories, hop into voice calls, and redeem points for real lifestyle rewards.
        </p>

        <div className="space-y-3 pt-2">
          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#111625]/60 border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">WhatsApp-Style Real-Time Chat</div>
              <div className="text-[11px] text-gray-400">Chat bubbles, double-tick read receipts, voice notes &amp; 24h statuses in Discord dark UI.</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#111625]/60 border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Redeem Rewards Store</div>
              <div className="text-[11px] text-gray-400">Spend your chat &amp; streak points on beauty, jewelry, accessories &amp; men&apos;s gear.</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#111625]/60 border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-rose-500" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Couple Mode &amp; Discord Servers</div>
              <div className="text-[11px] text-gray-400">Shared couple milestones, community channels, and WebRTC audio/video rooms.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login/Register Form Card */}
      <div className="w-full max-w-md bg-[#111625] border border-white/10 rounded-3xl p-7 shadow-2xl z-10 space-y-5">
        <div className="text-center">
          <img src="/linkora-logo.svg" alt="LINKORA" className="w-12 h-12 rounded-2xl mx-auto mb-3 shadow-lg shadow-purple-500/30 lg:hidden" />
          <h2 className="text-2xl font-black text-white">
            {isRegister ? 'Create Your ID & Pass' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {isRegister
              ? 'Pick your own unique ID & password to start chatting and earning.'
              : 'Log in with a pre-provided ID or your own created ID & password.'}
          </p>
        </div>

        {/* Invite Banner if arriving via someone's personal share link */}
        {inviterPreview && (
          <div className="p-3 bg-gradient-to-r from-purple-600/20 to-indigo-600/20 border border-purple-500/40 rounded-2xl flex items-center space-x-3">
            <Avatar src={inviterPreview.avatarUrl} name={inviterPreview.displayName} sizeClass="w-10 h-10" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white flex items-center space-x-1">
                <Link2 className="w-3.5 h-3.5 text-purple-300 flex-shrink-0" />
                <span className="truncate">Invited by {inviterPreview.displayName}</span>
              </div>
              <div className="text-[11px] text-purple-200/80">
                Create your ID &amp; pass below to chat privately with @{inviterPreview.username}.
              </div>
            </div>
          </div>
        )}

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#0A0D16] p-1 rounded-xl border border-white/5">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setLocalError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              !isRegister ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setLocalError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              isRegister ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Own ID</span>
          </button>
        </div>

        {/* Error Alerts */}
        {(localError || authError) && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs rounded-xl">
            {localError || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isRegister ? (
            <>
              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">
                  Your Unique ID (Username) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. priya_2026"
                  required
                  minLength={2}
                  maxLength={30}
                  className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Display Name (Optional)</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How friends see your name"
                  className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Auto-generated from your ID if left blank"
                  className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">User ID (Username) or Email</label>
              <input
                type="text"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="alex or alex@linkora.io"
                required
                className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">
              Password {isRegister && <span className="text-gray-500 font-normal">(min 4 characters)</span>}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={isRegister ? 4 : 1}
                className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 pr-10 text-sm text-white focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-purple-600/30 transition transform hover:scale-[1.01] flex items-center justify-center space-x-2"
          >
            <span>{isSubmitting ? 'Authenticating...' : isRegister ? 'Create My ID & Get +50 PTS' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Pre-Provided Test IDs & Passwords */}
        <div className="pt-3 border-t border-white/5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            <span>Pre-Provided Test IDs (Pass: <span className="text-purple-300 select-all">password123</span>)</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => loginDemoAccount('admin')}
              className="p-2 bg-[#151C30] hover:bg-emerald-600/20 border border-white/5 hover:border-emerald-500/40 text-emerald-400 rounded-xl text-xs font-bold transition text-center"
              title="ID: admin | Pass: password123"
            >
              <div>🛡️ admin</div>
              <div className="text-[9px] text-gray-400 font-normal mt-0.5">5000 PTS</div>
            </button>
            <button
              type="button"
              onClick={() => loginDemoAccount('alex')}
              className="p-2 bg-[#151C30] hover:bg-purple-600/20 border border-white/5 hover:border-purple-500/40 text-purple-300 rounded-xl text-xs font-bold transition text-center"
              title="ID: alex | Pass: password123"
            >
              <div>⚡ alex</div>
              <div className="text-[9px] text-gray-400 font-normal mt-0.5">320 PTS</div>
            </button>
            <button
              type="button"
              onClick={() => loginDemoAccount('maya')}
              className="p-2 bg-[#151C30] hover:bg-rose-600/20 border border-white/5 hover:border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold transition text-center"
              title="ID: maya | Pass: password123"
            >
              <div>💖 maya</div>
              <div className="text-[9px] text-gray-400 font-normal mt-0.5">410 PTS</div>
            </button>
          </div>
          <p className="text-[10px] text-gray-500 text-center">
            Tip: To test live 2-person chat, log in as <span className="text-gray-300">alex</span> (or create a new ID) in one tab and <span className="text-gray-300">maya</span> in an Incognito window!
          </p>
        </div>
      </div>
    </div>
  );
};
