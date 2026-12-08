import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { X, Settings, Moon, Sun, LogOut, Shield, Volume2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user, logout, theme, setTheme } = useAuthStore();

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-lg">
            <Settings className="w-5 h-5 text-purple-400" />
            <span>Platform Settings</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account Details */}
        <div className="p-4 bg-[#151C30] border border-white/5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img
              src={user.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
              alt={user.username}
              className="w-12 h-12 rounded-full object-cover bg-[#181F38]"
            />
            <div>
              <div className="font-bold text-sm text-white">{user.profile?.displayName || user.username}</div>
              <div className="text-xs text-gray-400">@{user.username} • {user.email}</div>
              {user.isAdmin && (
                <span className="inline-block mt-1 text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full">
                  System Administrator
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Theme Settings */}
        <div>
          <label className="text-xs font-bold text-gray-300 block mb-2">Theme Appearance</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setTheme('dark')}
              className={`p-3 rounded-2xl border text-left text-xs transition flex items-center space-x-3 ${
                theme === 'dark'
                  ? 'bg-purple-600/20 border-purple-500/50 text-white font-bold'
                  : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
              }`}
            >
              <Moon className="w-5 h-5 text-purple-400" />
              <div>
                <div>Deep Navy (Dark-First)</div>
                <div className="text-[10px] text-gray-500">LINKORA signature aesthetic</div>
              </div>
            </button>

            <button
              onClick={() => setTheme('light')}
              className={`p-3 rounded-2xl border text-left text-xs transition flex items-center space-x-3 ${
                theme === 'light'
                  ? 'bg-purple-600/20 border-purple-500/50 text-white font-bold'
                  : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-400" />
              <div>
                <div>Light Mode</div>
                <div className="text-[10px] text-gray-500">Daytime contrast</div>
              </div>
            </button>
          </div>
        </div>

        {/* Audio / Voice Settings Info */}
        <div className="p-4 bg-[#151C30] border border-white/5 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-gray-300 flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span>WebRTC Voice & Audio Processing</span>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            LINKORA uses peer-to-peer WebRTC mesh topology with Google STUN servers for ultra-low latency audio, acoustic echo cancellation, and active speaking halo indicators.
          </p>
        </div>

        {/* Logout Button */}
        <div className="pt-2 border-t border-white/5 flex items-center justify-between">
          <div className="text-[11px] text-gray-500">
            LINKORA v1.0.0 • Connected & Verified
          </div>
          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="px-4 py-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center space-x-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
