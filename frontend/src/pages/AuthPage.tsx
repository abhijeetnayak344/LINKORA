import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Sparkles, ArrowRight, Shield, Heart, Radio, Flame } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, register, error: authError } = useAuthStore();
  const [isRegister, setIsRegister] = useState(false);

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setIsSubmitting(true);

    try {
      if (isRegister) {
        await register({
          email: email.trim(),
          username: username.trim(),
          password,
          displayName: displayName.trim() || undefined,
        });
      } else {
        await login({
          emailOrUsername: (email || username).trim(),
          password,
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
            <p className="text-xs text-purple-400 font-extrabold uppercase tracking-widest">Connect More. Earn Together.</p>
          </div>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed">
          The next-generation social communication platform combining Discord-inspired servers, encrypted WhatsApp-like statuses, WebRTC crystal audio, and an engagement-based reward ecosystem.
        </p>

        <div className="space-y-3 pt-2">
          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#111625]/60 border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Reward Engine & Ledger</div>
              <div className="text-[11px] text-gray-400">Earn verifiable points from genuine chats & streaks.</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#111625]/60 border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-rose-500" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Couple Mode</div>
              <div className="text-[11px] text-gray-400">Mutual milestones, shared streak bonuses, and zero message leakage.</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#111625]/60 border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">WebRTC Low Latency Audio</div>
              <div className="text-[11px] text-gray-400">Mesh voice rooms with active speaker green halos and screen sharing.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login/Register Form Card */}
      <div className="w-full max-w-md bg-[#111625] border border-white/10 rounded-3xl p-8 shadow-2xl z-10 space-y-6">
        <div className="text-center">
          <img src="/linkora-logo.svg" alt="LINKORA" className="w-12 h-12 rounded-2xl mx-auto mb-3 shadow-lg shadow-purple-500/30 lg:hidden" />
          <h2 className="text-2xl font-black text-white">
            {isRegister ? 'Join LINKORA' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {isRegister
              ? 'Create an account to start communicating and earning points.'
              : 'Enter your credentials to access your servers and rewards.'}
          </p>
        </div>

        {/* Error Alerts */}
        {(localError || authError) && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs rounded-xl">
            {localError || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  required
                  className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_vance"
                  required
                  className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Display Name (Optional)</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Vance"
                  className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </>
          )}

          {!isRegister && (
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Email or Username</label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@linkora.io or alex"
                required
                className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-purple-600/30 transition transform hover:scale-[1.02] flex items-center justify-center space-x-2"
          >
            <span>{isSubmitting ? 'Authenticating...' : isRegister ? 'Create Account (+50 PTS Bonus)' : 'Log In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Switch between Login and Register */}
        <div className="text-center text-xs text-gray-400">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <button onClick={() => setIsRegister(false)} className="text-purple-400 hover:underline font-bold">
                Log In
              </button>
            </>
          ) : (
            <>
              Don't have an account yet?{' '}
              <button onClick={() => setIsRegister(true)} className="text-purple-400 hover:underline font-bold">
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Demo Fast Login Shortcuts */}
        <div className="pt-4 border-t border-white/5 space-y-2">
          <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider text-center">
            One-Click Demo Accounts:
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => loginDemoAccount('admin')}
              className="p-2 bg-[#151C30] hover:bg-emerald-600/20 border border-white/5 hover:border-emerald-500/40 text-emerald-400 rounded-xl text-xs font-bold transition text-center"
              title="Admin account with full governance privileges"
            >
              🛡️ Admin
            </button>
            <button
              type="button"
              onClick={() => loginDemoAccount('alex')}
              className="p-2 bg-[#151C30] hover:bg-purple-600/20 border border-white/5 hover:border-purple-500/40 text-purple-300 rounded-xl text-xs font-bold transition text-center"
              title="Alex Vance (Mod, linked in Couple Mode)"
            >
              ⚡ Alex
            </button>
            <button
              type="button"
              onClick={() => loginDemoAccount('maya')}
              className="p-2 bg-[#151C30] hover:bg-rose-600/20 border border-white/5 hover:border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold transition text-center"
              title="Maya Lin (Partner, linked in Couple Mode)"
            >
              💖 Maya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
