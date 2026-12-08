import React, { useState } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { useCallStore } from '../../store/useCallStore';
import { UserBottomPanel } from './UserBottomPanel';
import { Hash, Volume2, Plus, ChevronDown, Lock, UserPlus, MessageSquare, Compass, Sparkles } from 'lucide-react';
import { Channel } from '../../types';

interface Props {
  onCreateChannel: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export const ChannelSidebar: React.FC<Props> = ({ onCreateChannel, onOpenSettings, onOpenProfile }) => {
  const { activeServer, activeChannel, selectChannel, activeView, setActiveView } = useServerStore();
  const { conversations, activeConversation, selectConversation } = useChatStore();
  const { activeVoiceChannelId, joinVoiceRoom } = useCallStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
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

  return (
    <div className="w-60 bg-[#0E1322] border-r border-white/5 flex flex-col flex-shrink-0 select-none z-20">
      <div className="flex-1 flex flex-col min-h-0">
        {/* If in Direct Messages view */}
        {activeView === 'dms' && !activeServer ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between font-semibold text-white text-sm shadow-sm">
              <span className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-purple-400" />
                <span>Direct Messages</span>
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
              <div className="text-[11px] font-bold text-gray-400 px-2 uppercase tracking-wider mb-2">
                Conversations ({conversations.length})
              </div>
              {conversations.length === 0 ? (
                <div className="text-center py-8 px-4 text-xs text-gray-500">
                  <p className="mb-2">No active conversations.</p>
                  <button
                    onClick={() => setActiveView('friends')}
                    className="text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    Find Friends to Chat
                  </button>
                </div>
              ) : (
                conversations.map((conv) => {
                  const isSelected = activeConversation?.id === conv.id;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => selectConversation(conv)}
                      className={`w-full flex items-center space-x-2.5 px-2.5 py-2 rounded-lg text-left transition ${
                        isSelected
                          ? 'bg-purple-600/20 text-white font-medium border border-purple-500/30'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <img
                          src={conv.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + conv.id}
                          alt={conv.displayName}
                          className="w-7 h-7 rounded-full bg-[#181F38] object-cover ring-1 ring-white/10"
                        />
                        {conv.otherMembers[0]?.presence === 'ONLINE' && (
                          <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-[#0E1322]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs truncate font-medium">{conv.displayName}</div>
                        {conv.lastMessage && (
                          <div className="text-[11px] text-gray-400 truncate">
                            {conv.lastMessage.content}
                          </div>
                        )}
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="bg-purple-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {conv.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : activeServer ? (
          /* If in Server view */
          <div className="flex-1 flex flex-col min-h-0">
            {/* Server Header Dropdown */}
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
                    {copiedInvite ? <span className="text-[10px] text-emerald-400">Copied!</span> : <span className="text-[10px] text-gray-400">Copy Code</span>}
                  </button>

                  {(activeServer.myRole === 'OWNER' || activeServer.myRole === 'ADMIN' || activeServer.myRole === 'MODERATOR') && (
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

            {/* Channels & Categories List */}
            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
              {/* Uncategorized channels */}
              {activeServer.channels && activeServer.channels.length > 0 && (
                <div className="space-y-0.5">
                  {activeServer.channels.map((channel) => renderChannelItem(channel))}
                </div>
              )}

              {/* Categorized channels */}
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
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
            <div className="w-12 h-12 rounded-2xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
              <Compass className="w-6 h-6" />
            </div>
            <h4 className="text-white text-xs font-bold mb-1">Community Hub</h4>
            <p className="text-[11px] text-gray-400 mb-4">
              Select a server or jump to direct messaging.
            </p>
            <button
              onClick={() => setActiveView('dms')}
              className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/20 transition flex items-center justify-center space-x-2"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Direct Messages</span>
            </button>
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
