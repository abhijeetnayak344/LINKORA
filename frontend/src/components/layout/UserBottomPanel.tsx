import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Mic, MicOff, Headphones, Settings, VolumeX } from 'lucide-react';

interface Props {
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export const UserBottomPanel: React.FC<Props> = ({ onOpenSettings, onOpenProfile }) => {
  const { user, micMuted, soundMuted, toggleMic, toggleSound } = useAuthStore();

  if (!user) return null;

  const displayName = user.profile?.displayName || user.username;
  const avatarUrl = user.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`;
  const presence = user.profile?.presence || 'ONLINE';

  const getPresenceColor = () => {
    switch (presence) {
      case 'ONLINE': return 'bg-emerald-500 ring-2 ring-[#0B0E17]';
      case 'IDLE': return 'bg-amber-500 ring-2 ring-[#0B0E17]';
      case 'DND': return 'bg-rose-500 ring-2 ring-[#0B0E17]';
      default: return 'bg-gray-500 ring-2 ring-[#0B0E17]';
    }
  };

  return (
    <div className="h-[56px] bg-[#0A0D16] border-t border-white/5 px-2 flex items-center justify-between z-20">
      {/* Profile & Name */}
      <button
        onClick={onOpenProfile}
        className="flex items-center space-x-2.5 p-1 rounded-lg hover:bg-white/5 transition flex-1 min-w-0 text-left mr-1"
        title="View Profile & Settings"
      >
        <div className="relative flex-shrink-0">
          <img src={avatarUrl} alt={displayName} className="w-8 h-8 rounded-full bg-[#181F38] object-cover ring-1 ring-purple-500/30" />
          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ${getPresenceColor()}`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-white truncate flex items-center space-x-1">
            <span>{displayName}</span>
            {user.rewardBalance && (
              <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1 rounded font-bold">
                Lv.{user.rewardBalance.level}
              </span>
            )}
          </div>
          <div className="text-[11px] text-gray-400 truncate">
            {user.profile?.customStatus || `@${user.username}`}
          </div>
        </div>
      </button>

      {/* Control Buttons: Mic, Audio, Settings */}
      <div className="flex items-center space-x-0.5">
        <button
          onClick={toggleMic}
          className={`p-1.5 rounded-md transition ${
            micMuted
              ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
              : 'text-gray-400 hover:bg-white/5 hover:text-white'
          }`}
          title={micMuted ? 'Unmute Microphone' : 'Mute Microphone'}
        >
          {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <button
          onClick={toggleSound}
          className={`p-1.5 rounded-md transition ${
            soundMuted
              ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
              : 'text-gray-400 hover:bg-white/5 hover:text-white'
          }`}
          title={soundMuted ? 'Undeafen Audio' : 'Deafen Audio'}
        >
          {soundMuted ? <VolumeX className="w-4 h-4" /> : <Headphones className="w-4 h-4" />}
        </button>

        <button
          onClick={onOpenSettings}
          className="p-1.5 text-gray-400 hover:bg-white/5 hover:text-white rounded-md transition"
          title="User Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
