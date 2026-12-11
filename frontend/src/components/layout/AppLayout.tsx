import React, { useState, useEffect } from 'react';
import { ServerSidebar } from './ServerSidebar';
import { ChannelSidebar } from './ChannelSidebar';
import { MemberSidebar } from './MemberSidebar';
import { ChatArea } from '../chat/ChatArea';
import { VoiceRoom } from '../voice/VoiceRoom';
import { RewardDashboard } from '../rewards/RewardDashboard';
import { RedeemStore } from '../rewards/RedeemStore';
import { StatusFeed } from '../social/StatusFeed';
import { CoupleModeView } from '../couple/CoupleModeView';
import { FriendsView } from '../social/FriendsView';
import { AdminDashboard } from '../admin/AdminDashboard';

import { CreateServerModal } from '../modals/CreateServerModal';
import { CreateChannelModal } from '../modals/CreateChannelModal';
import { ServerDiscoveryModal } from '../modals/ServerDiscoveryModal';
import { UserProfileModal } from '../modals/UserProfileModal';
import { SettingsModal } from '../modals/SettingsModal';
import { NewChatModal } from '../modals/NewChatModal';
import { RewardCelebrationModal } from '../rewards/RewardCelebrationModal';

import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { useCallStore } from '../../store/useCallStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useFriendStore } from '../../store/useFriendStore';
import { api } from '../../services/api';
import { Radio, Mic, MicOff, PhoneOff } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { activeServer, activeChannel, activeView, loadServers } = useServerStore();
  const { setupSocketListeners, loadConversations } = useChatStore();
  const {
    activeVoiceChannelId,
    activeVoiceChannelName,
    isMuted,
    toggleMute,
    leaveVoiceRoom,
    setupSocketListeners: setupCallSocketListeners,
  } = useCallStore();

  const [showMembers, setShowMembers] = useState(true);
  const [showCreateServer, setShowCreateServer] = useState(false);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showDiscovery, setShowDiscovery] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);

  useEffect(() => {
    loadServers();
    loadConversations();
    setupSocketListeners();
    setupCallSocketListeners();

    const urlInvite = new URLSearchParams(window.location.search).get('invite');
    const storedInvite = localStorage.getItem('linkora_pending_invite');
    const pendingInvite = urlInvite || storedInvite;
    if (pendingInvite) {
      localStorage.removeItem('linkora_pending_invite');
      if (urlInvite) {
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
      }
      api
        .post('/friends/accept-invite', { inviteCode: pendingInvite })
        .then(async (res: any) => {
          await useFriendStore.getState().loadFriends();
          await loadConversations();
          if (res.data?.conversation) {
            useServerStore.getState().selectServer(null);
            useServerStore.getState().setActiveView('dms');
            await useChatStore.getState().selectConversation(res.data.conversation);
          }
        })
        .catch(() => {});
    }
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#07090E] text-[#F8FAFC]">
      {/* AREA 1: Server Navigation Sidebar */}
      <ServerSidebar
        onCreateServer={() => setShowCreateServer(true)}
        onDiscover={() => setShowDiscovery(true)}
      />

      {/* AREA 2: Channel Sidebar (or DM list) */}
      <ChannelSidebar
        onCreateChannel={() => setShowCreateChannel(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenProfile={() => setShowProfile(true)}
        onNewChat={() => setShowNewChat(true)}
      />

      {/* AREA 3: Main Workspace Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {activeView === 'rewards' ? (
          <RewardDashboard />
        ) : activeView === 'redeem' ? (
          <RedeemStore />
        ) : activeView === 'status' ? (
          <StatusFeed />
        ) : activeView === 'couple' ? (
          <CoupleModeView />
        ) : activeView === 'friends' ? (
          <FriendsView />
        ) : activeView === 'admin' ? (
          <AdminDashboard />
        ) : activeChannel?.type === 'VOICE' ? (
          <VoiceRoom />
        ) : (
          <ChatArea
            onToggleMembers={() => setShowMembers(!showMembers)}
            onNewChat={() => setShowNewChat(true)}
          />
        )}

        {/* Floating Voice Bar when user is in a voice call while navigating other views */}
        {activeVoiceChannelId && activeChannel?.type !== 'VOICE' && (
          <div className="absolute bottom-4 left-4 z-40 bg-[#111625] border border-emerald-500/40 rounded-2xl p-2.5 px-4 shadow-2xl flex items-center space-x-3">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <div>
              <div className="text-xs font-bold text-white truncate max-w-[120px]">
                {activeVoiceChannelName}
              </div>
              <div className="text-[10px] text-emerald-400">Voice Connected</div>
            </div>

            <div className="flex items-center space-x-1 pl-2 border-l border-white/10">
              <button
                onClick={toggleMute}
                className={`p-1.5 rounded-lg transition ${
                  isMuted ? 'bg-rose-500/20 text-rose-400' : 'text-gray-400 hover:text-white'
                }`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={leaveVoiceRoom}
                className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition"
                title="Disconnect"
              >
                <PhoneOff className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* AREA 4: Member Sidebar (Server channel views on desktop) */}
      {showMembers && activeServer && activeView === 'channels' && activeChannel?.type === 'TEXT' && (
        <MemberSidebar />
      )}

      {/* Modals */}
      <CreateServerModal
        isOpen={showCreateServer}
        onClose={() => setShowCreateServer(false)}
      />
      <CreateChannelModal
        isOpen={showCreateChannel}
        onClose={() => setShowCreateChannel(false)}
      />
      <ServerDiscoveryModal
        isOpen={showDiscovery}
        onClose={() => setShowDiscovery(false)}
      />
      <UserProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
      <NewChatModal
        isOpen={showNewChat}
        onClose={() => setShowNewChat(false)}
      />
      <RewardCelebrationModal />
    </div>
  );
};
