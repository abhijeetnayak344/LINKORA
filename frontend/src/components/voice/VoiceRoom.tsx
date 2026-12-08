import React, { useRef, useEffect } from 'react';
import { useCallStore } from '../../store/useCallStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Mic, MicOff, Headphones, VolumeX, Video, VideoOff, ScreenShare, PhoneOff, Radio } from 'lucide-react';

export const VoiceRoom: React.FC = () => {
  const {
    activeVoiceChannelName,
    activeServerName,
    participants,
    isMuted,
    isDeafened,
    isVideoOn,
    isScreenSharing,
    isSpeaking,
    remoteStreams,
    toggleMute,
    toggleDeafen,
    toggleVideo,
    toggleScreenShare,
    leaveVoiceRoom,
  } = useCallStore();

  const { user } = useAuthStore();
  const localVideoRef = useRef<HTMLVideoElement>(null);

  return (
    <div className="flex-1 flex flex-col bg-[#07090E] select-none z-10 overflow-hidden">
      {/* Top Header */}
      <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-2">
          <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
          <span className="font-bold text-white text-sm">{activeVoiceChannelName}</span>
          <span className="text-xs text-gray-500">|</span>
          <span className="text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full">
            RTC Mesh Connected (STUN)
          </span>
        </div>

        <div className="text-xs text-gray-400">
          {participants.length} Active in Room
        </div>
      </div>

      {/* Video / Audio Participants Grid */}
      <div className="flex-1 p-6 overflow-y-auto flex items-center justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-5xl">
          {/* Local User Card */}
          <div
            className={`relative aspect-video rounded-2xl bg-[#111625] border flex flex-col items-center justify-center overflow-hidden transition-all duration-200 ${
              isSpeaking && !isMuted
                ? 'border-emerald-500 ring-4 ring-emerald-500/40 shadow-lg shadow-emerald-500/20'
                : 'border-white/10'
            }`}
          >
            {isVideoOn ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover mirror"
              />
            ) : (
              <div className="relative">
                <img
                  src={user?.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username}`}
                  alt={user?.username}
                  className="w-20 h-20 rounded-full bg-[#181F38] object-cover ring-2 ring-purple-500/50"
                />
                {isSpeaking && !isMuted && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[#111625] animate-ping" />
                )}
              </div>
            )}

            {/* Bottom info tag */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs text-white">
              <span className="font-semibold truncate">
                {user?.profile?.displayName || user?.username} (You)
              </span>
              <div className="flex items-center space-x-1.5">
                {isMuted && <MicOff className="w-3.5 h-3.5 text-rose-400" />}
                {isDeafened && <VolumeX className="w-3.5 h-3.5 text-rose-400" />}
              </div>
            </div>
          </div>

          {/* Remote Participants */}
          {participants
            .filter((p) => p.userId !== user?.id)
            .map((p) => {
              const remoteStream = remoteStreams[p.userId];
              return (
                <div
                  key={p.userId}
                  className={`relative aspect-video rounded-2xl bg-[#111625] border flex flex-col items-center justify-center overflow-hidden transition-all duration-200 ${
                    p.isSpeaking && !p.isMuted
                      ? 'border-emerald-500 ring-4 ring-emerald-500/40 shadow-lg shadow-emerald-500/20'
                      : 'border-white/10'
                  }`}
                >
                  {remoteStream && p.isVideoOn ? (
                    <video
                      autoPlay
                      playsInline
                      ref={(el) => {
                        if (el && remoteStream) el.srcObject = remoteStream;
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative">
                      <img
                        src={p.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${p.username}`}
                        alt={p.username}
                        className="w-20 h-20 rounded-full bg-[#181F38] object-cover ring-2 ring-white/10"
                      />
                      {p.isSpeaking && !p.isMuted && (
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[#111625] animate-ping" />
                      )}
                    </div>
                  )}

                  {/* Remote user info tag */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs text-white">
                    <span className="font-semibold truncate">{p.displayName || p.username}</span>
                    <div className="flex items-center space-x-1.5">
                      {p.isMuted && <MicOff className="w-3.5 h-3.5 text-rose-400" />}
                      {p.isDeafened && <VolumeX className="w-3.5 h-3.5 text-rose-400" />}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Media Controls Bar */}
      <div className="h-20 bg-[#0E1322] border-t border-white/5 flex items-center justify-center space-x-3 px-4 z-20">
        {/* Mic Toggle */}
        <button
          onClick={toggleMute}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition shadow-lg ${
            isMuted
              ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
              : 'bg-[#181F38] text-white hover:bg-white/10'
          }`}
          title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Deafen Toggle */}
        <button
          onClick={toggleDeafen}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition shadow-lg ${
            isDeafened
              ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
              : 'bg-[#181F38] text-white hover:bg-white/10'
          }`}
          title={isDeafened ? 'Undeafen Audio' : 'Deafen Audio'}
        >
          {isDeafened ? <VolumeX className="w-5 h-5" /> : <Headphones className="w-5 h-5" />}
        </button>

        {/* Camera Toggle */}
        <button
          onClick={toggleVideo}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition shadow-lg ${
            isVideoOn
              ? 'bg-purple-600 text-white shadow-purple-500/30'
              : 'bg-[#181F38] text-gray-300 hover:bg-white/10'
          }`}
          title={isVideoOn ? 'Turn Camera Off' : 'Turn Camera On'}
        >
          {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* Screen Share Toggle */}
        <button
          onClick={toggleScreenShare}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition shadow-lg ${
            isScreenSharing
              ? 'bg-emerald-600 text-white shadow-emerald-500/30'
              : 'bg-[#181F38] text-gray-300 hover:bg-white/10'
          }`}
          title={isScreenSharing ? 'Stop Screen Sharing' : 'Share Screen'}
        >
          <ScreenShare className="w-5 h-5" />
        </button>

        {/* Disconnect Voice */}
        <button
          onClick={leaveVoiceRoom}
          className="w-12 h-12 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition shadow-lg shadow-rose-600/30"
          title="Disconnect from Voice Channel"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
