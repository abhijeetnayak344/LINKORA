import React, { useState } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { useCallStore } from '../../store/useCallStore';
import { useAuthStore } from '../../store/useAuthStore';
import { UserBottomPanel } from './UserBottomPanel';
import { Avatar } from '../common/Avatar';
import {
  Hash,
  Volume2,
  Plus,
  ChevronDown,
  Lock,
  UserPlus,
  MessageCircle,
  MessageSquarePlus,
  Search,
  Users,
  CheckCheck,
  Link2,
  Check,
} from 'lucide-react';
import { Channel } from '../../types';

interface Props {
  onCreateChannel: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onNewChat: () => void;
}

export const ChannelSidebar: React.FC<Props> = ({
  onCreateChannel,
  onOpenSettings,
  onOpenProfile,
  onNewChat,
}) => {
  const { activeServer, activeChannel, selectChannel, activeView, setActiveView } = useServerStore();
  const { conversations, activeConversation, selectConversation } = useChatStore();
  const { activeVoiceChannelId, joinVoiceRoom } = useCallStore();
  const { user } = useAuthStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [chatSearch, setChatSearch] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<{ [key: string]: boolean }>({});

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleCopyInvite = () => {
    if (activeServer?.inviteCode) {
      navigator.clipboard.writeText(activeServer.inviteCode);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    }
  };

  const formatChatTime = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const filteredConversations = conversations.filter((conv) => {
    if (!chatSearch.trim()) return true;
    const q = chatSearch.toLowerCase();
    return (
      conv.displayName.toLowerCase().includes(q) ||
      conv.otherMembers.some((m) => m.username.toLowerCase().includes(q)) ||
      (conv.lastMessage?.content || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-72 bg-[#0E1322] border-r border-white/5 flex flex-col flex-shrink-0 select-none z-20">
      <div className="flex-1 flex flex-col min-h-0">
        {activeServer && activeView === 'channels' ? (
          /* Discord Server Channels View */
          <div className="flex-1 flex flex-col min-h-0">
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="w-full h-12 border-b border-white/5 px-4 flex items-center justify-between font-bold text-white text-sm hover:bg-white/5 transition shadow-sm"
              >
                <span className="truncate">{activeServer.name}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </button>

              {menuOpen && (
                <div className="absolute top-13 left-2 right-2 bg-[#151C30] border border-white/10 rounded-xl shadow-2xl p-1.5 z-50 space-y-1">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      handleCopyInvite();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-purple-300 hover:bg-purple-600/20 hover:text-white rounded-lg transition"
                  >
                    <span className="flex items-center space-x-2">
                      <UserPlus className="w-4 h-4" />
                      <span>Invite Friends</span>
                    </span>
                    {copiedInvite ? (
                      <span className="text-[10px] text-emerald-400">Copied!</span>
                    ) : (
                      <span className="text-[10px] text-gray-400">Copy Code</span>
                    )}
                  </button>

                  {(activeServer.myRole === 'OWNER' ||
                    activeServer.myRole === 'ADMIN' ||
                    activeServer.myRole === 'MODERATOR') && (
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onCreateChannel();
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/10 hover:text-white rounded-lg transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Channel</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
              {activeServer.channels && activeServer.channels.length > 0 && (
                <div className="space-y-0.5">
                  {activeServer.channels.map((channel) => renderChannelItem(channel))}
                </div>
              )}

              {activeServer.categories?.map((cat) => {
                const isCollapsed = collapsedCategories[cat.id];
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 px-2 py-1 tracking-wider uppercase group">
                      <button
                        onClick={() => toggleCategory(cat.id)}
                        className="flex items-center space-x-1 hover:text-white transition"
                      >
                        <ChevronDown className={`w-3 h-3 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                        <span>{cat.name}</span>
                      </button>
                      {(activeServer.myRole === 'OWNER' || activeServer.myRole === 'ADMIN') && (
                        <button
                          onClick={onCreateChannel}
                          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition"
                          title="Create Channel in Category"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {!isCollapsed && (
                      <div className="space-y-0.5">
                        {cat.channels?.map((channel) => renderChannelItem(channel))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* WhatsApp-style Chats List (Default View in Discord Theme) */
          <div className="flex-1 flex flex-col min-h-0">
            <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between shadow-sm">
              <span className="flex items-center space-x-2 font-black text-white text-sm tracking-tight">
                <MessageCircle className="w-4 h-4 text-purple-400" />
                <span>Chats</span>
              </span>

              <button
                onClick={onNewChat}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-bold transition"
                title="Share Invite Link or Start New Chat"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
            </div>

            {/* Share Personal Invite Link Quick Strip */}
            {user?.inviteCode && (
              <div className="px-3 pt-2.5">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/?invite=${user.inviteCode}`);
                    setCopiedInvite(true);
                    setTimeout(() => setCopiedInvite(false), 2000);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/30 text-[11px] text-purple-200 transition"
                >
                  <span className="flex items-center space-x-1.5 font-semibold truncate">
                    <Link2 className="w-3.5 h-3.5 text-purple-300 flex-shrink-0" />
                    <span className="truncate">Share My Invite Link</span>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-300 flex-shrink-0 ml-1 flex items-center space-x-0.5">
                    {copiedInvite ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <span>Copy</span>
                    )}
                  </span>
                </button>
              </div>
            )}

            {/* Search Chats Input */}
            <div className="px-3 pt-3 pb-2">
              <div className="flex items-center space-x-2 bg-[#151C30] border border-white/5 rounded-xl px-3 py-2 focus-within:border-purple-500/50 transition">
                <Search className="w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  placeholder="Search or start new chat..."
                  className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
              {filteredConversations.length === 0 ? (
                <div className="text-center py-10 px-4 text-xs text-gray-500 space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center mx-auto text-purple-400">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <p>
                    {conversations.length === 0
                      ? 'No chats yet. Pick anyone on LINKORA and start messaging!'
                      : 'No matching chats found.'}
                  </p>
                  <button
                    onClick={onNewChat}
                    className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition"
                  >
                    + Start New Chat
                  </button>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isSelected = activeConversation?.id === conv.id && activeView === 'dms';
                  const isOnline = conv.type === 'DIRECT' && conv.otherMembers[0]?.presence === 'ONLINE';
                  const isSentByMe = conv.lastMessage?.sender?.id === user?.id || conv.lastMessage?.senderId === user?.id;

                  return (
                    <button
                      key={conv.id}
                      onClick={() => {
                        setActiveView('dms');
                        selectConversation(conv);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-2xl text-left transition ${
                        isSelected
                          ? 'bg-purple-600/20 text-white border border-purple-500/30 shadow-md'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white border border-transparent'
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        {conv.type === 'GROUP' && !conv.avatarUrl ? (
                          <div className="w-10 h-10 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                            <Users className="w-5 h-5" />
                          </div>
                        ) : (
                          <Avatar
                            src={conv.avatarUrl}
                            name={conv.displayName}
                            sizeClass="w-10 h-10"
                            className="ring-1 ring-white/10"
                          />
                        )}
                        {isOnline && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#0E1322]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white truncate">{conv.displayName}</span>
                          <span className="text-[10px] text-gray-500 flex-shrink-0 ml-1">
                            {formatChatTime(conv.lastMessage?.createdAt || conv.updatedAt)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <div className="text-[11px] text-gray-400 truncate flex items-center space-x-1">
                            {conv.lastMessage ? (
                              <>
                                {isSentByMe && (
                                  <CheckCheck className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                                )}
                                <span className="truncate">{conv.lastMessage.content || '📎 Attachment'}</span>
                              </>
                            ) : (
                              <span className="italic text-gray-500">Tap to start chatting...</span>
                            )}
                          </div>
                          {conv.unreadCount > 0 && (
                            <span className="bg-emerald-500 text-black text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ml-1.5 flex-shrink-0">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Persistent User Bottom Panel */}
      <UserBottomPanel onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
    </div>
  );

  function renderChannelItem(channel: Channel) {
    const isSelected = activeChannel?.id === channel.id;
    const isVoice = channel.type === 'VOICE';
    const isInVoice = activeVoiceChannelId === channel.id;

    return (
      <button
        key={channel.id}
        onClick={() => {
          if (isVoice) {
            joinVoiceRoom(channel.id, channel.name, activeServer?.name || 'Server');
          }
          selectChannel(channel);
        }}
        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition group ${
          isSelected
            ? 'bg-purple-600/20 text-white font-medium border border-purple-500/30'
            : isInVoice
            ? 'bg-emerald-600/20 text-emerald-300 font-medium'
            : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
        }`}
      >
        <span className="flex items-center space-x-2 truncate">
          {isVoice ? (
            <Volume2 className={`w-4 h-4 flex-shrink-0 ${isInVoice ? 'text-emerald-400 animate-pulse' : 'text-gray-400'}`} />
          ) : (
            <Hash className="w-4 h-4 flex-shrink-0 text-gray-400" />
          )}
          <span className="truncate">{channel.name}</span>
        </span>
        {channel.isPrivate && <Lock className="w-3 h-3 text-gray-500 flex-shrink-0 ml-1" />}
      </button>
    );
  }
};
