import React, { useState, useEffect, useRef } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { socketService } from '../../services/socket';
import { MessageItem } from './MessageItem';
import { MessageComposer } from './MessageComposer';
import { Message } from '../../types';
import {
  Hash,
  Pin,
  Search,
  Users,
  MessageCircle,
  MessageSquarePlus,
  Gift,
  CircleDot,
} from 'lucide-react';

interface Props {
  onToggleMembers?: () => void;
  onNewChat?: () => void;
}

export const ChatArea: React.FC<Props> = ({ onToggleMembers, onNewChat }) => {
  const { activeServer, activeChannel, setActiveView } = useServerStore();
  const {
    messages,
    activeConversation,
    loadChannelMessages,
    sendMessage,
    editMessage,
    deleteMessage,
    toggleReaction,
    togglePin,
    typingUsers,
  } = useChatStore();

  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeChannel?.id) {
      loadChannelMessages(activeChannel.id);
    }
  }, [activeChannel?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const currentTargetId = activeChannel?.id || activeConversation?.id;
  const currentTargetType = activeChannel ? 'channel' : 'conversation';
  const currentTypingUsers = (currentTargetId && typingUsers[currentTargetId]) || [];

  const handleSendMessage = async (content: string, attachments?: any[]) => {
    if (!currentTargetId) return;

    await sendMessage({
      channelId: activeChannel?.id,
      conversationId: activeConversation?.id,
      content,
      replyToId: replyingTo?.id,
      attachments,
    });

    setReplyingTo(null);
  };

  const filteredMessages = messages.filter((m) => {
    if (showPinnedOnly && !m.isPinned) return false;
    if (searchQuery.trim()) {
      return (
        m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.sender.username.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  const formatDateLabel = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    const yesterday = new Date(Date.now() - 86400000);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (!activeChannel && !activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0B0E17] p-8 text-center select-none relative overflow-hidden">
        <div className="absolute w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600/25 to-indigo-600/25 border border-purple-500/30 flex items-center justify-center mb-6 shadow-2xl shadow-purple-500/10">
          <MessageCircle className="w-10 h-10 text-purple-400" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight mb-2">
          LINKORA WhatsApp Chat
        </h2>
        <p className="text-sm text-gray-400 max-w-md mb-7 leading-relaxed">
          Pick any conversation from the left sidebar or start a new 1-on-1 or group chat! Every genuine message earns points you can redeem in the Rewards Shop.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onNewChat && (
            <button
              onClick={onNewChat}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm transition shadow-lg shadow-purple-600/25 flex items-center space-x-2"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Start New Chat</span>
            </button>
          )}
          <button
            onClick={() => setActiveView('redeem')}
            className="px-5 py-2.5 rounded-xl bg-pink-600/15 hover:bg-pink-600/25 text-pink-300 border border-pink-500/30 font-bold text-sm transition flex items-center space-x-2"
          >
            <Gift className="w-4 h-4 text-pink-400" />
            <span>Redeem Rewards Shop</span>
          </button>
          <button
            onClick={() => setActiveView('status')}
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-semibold text-sm transition flex items-center space-x-2"
          >
            <CircleDot className="w-4 h-4 text-fuchsia-400" />
            <span>24h Status Stories</span>
          </button>
        </div>
      </div>
    );
  }

  const isWhatsAppMode = Boolean(!activeChannel && activeConversation);
  const directPeer = activeConversation?.type === 'DIRECT' ? activeConversation.otherMembers[0] : null;
  const isPeerOnline = directPeer?.presence === 'ONLINE';

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] min-w-0 z-10">
      {/* Top Header */}
      <div className="h-14 border-b border-white/5 px-4 flex items-center justify-between shadow-sm select-none bg-[#0E1322]/90 backdrop-blur-md">
        <div className="flex items-center space-x-3 min-w-0">
          {activeChannel ? (
            <>
              <Hash className="w-5 h-5 text-purple-400 flex-shrink-0" />
              <span className="font-bold text-white text-sm truncate">{activeChannel.name}</span>
              {activeChannel.topic && (
                <>
                  <span className="text-gray-600">|</span>
                  <span className="text-xs text-gray-400 truncate max-w-md hidden md:inline">
                    {activeChannel.topic}
                  </span>
                </>
              )}
            </>
          ) : activeConversation ? (
            <>
              <div className="relative flex-shrink-0">
                {activeConversation.type === 'GROUP' && !activeConversation.avatarUrl ? (
                  <div className="w-9 h-9 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                    <Users className="w-4 h-4" />
                  </div>
                ) : (
                  <img
                    src={
                      activeConversation.avatarUrl ||
                      `https://api.dicebear.com/7.x/bottts/svg?seed=${directPeer?.username || activeConversation.id}`
                    }
                    alt={activeConversation.displayName}
                    className="w-9 h-9 rounded-full bg-[#181F38] object-cover ring-1 ring-white/10"
                  />
                )}
                {isPeerOnline && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#0E1322]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-white text-sm truncate">{activeConversation.displayName}</div>
                <div className="text-[11px] truncate">
                  {currentTypingUsers.length > 0 ? (
                    <span className="text-emerald-400 font-semibold">typing...</span>
                  ) : activeConversation.type === 'GROUP' ? (
                    <span className="text-gray-400">
                      {activeConversation.otherMembers.length + 1} members • Group Chat
                    </span>
                  ) : isPeerOnline ? (
                    <span className="text-emerald-400">online</span>
                  ) : (
                    <span className="text-gray-400">@{directPeer?.username || 'user'} • offline</span>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Header Right Action Icons */}
        <div className="flex items-center space-x-1.5">
          {isWhatsAppMode && onNewChat && (
            <button
              onClick={onNewChat}
              className="p-2 text-gray-400 hover:text-purple-300 hover:bg-white/5 rounded-lg transition"
              title="New Chat"
            >
              <MessageSquarePlus className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => setShowPinnedOnly(!showPinnedOnly)}
            className={`p-2 rounded-lg transition ${
              showPinnedOnly ? 'bg-amber-500/20 text-amber-400' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            title="Pinned Messages"
          >
            <Pin className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2 rounded-lg transition ${
              showSearch ? 'bg-purple-600/20 text-purple-400' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            title="Search Messages"
          >
            <Search className="w-4 h-4" />
          </button>

          {onToggleMembers && activeServer && (
            <button
              onClick={onToggleMembers}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
              title="Toggle Members List"
            >
              <Users className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Optional Search Bar */}
      {showSearch && (
        <div className="px-4 py-2 bg-[#111625] border-b border-white/5 flex items-center space-x-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages in this chat..."
            className="flex-1 bg-transparent border-none text-xs text-white placeholder-gray-500 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-xs text-gray-400 hover:text-white">
              Clear
            </button>
          )}
        </div>
      )}

      {/* Message Feed */}
      <div
        className="flex-1 overflow-y-auto py-4 space-y-1 relative"
        style={
          isWhatsAppMode
            ? {
                backgroundImage:
                  'radial-gradient(rgba(139, 92, 246, 0.08) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }
            : undefined
        }
      >
        {/* Welcome / Encryption-style Banner */}
        {isWhatsAppMode ? (
          <div className="px-4 py-3 text-center select-none mb-2">
            <span className="inline-block bg-[#151C30]/90 border border-purple-500/20 text-[11px] text-gray-300 px-3.5 py-1.5 rounded-xl shadow">
              💬 Messages with <strong className="text-white">{activeConversation?.displayName}</strong> earn LINKORA points automatically!
            </span>
          </div>
        ) : (
          <div className="px-4 py-8 text-center select-none border-b border-white/5 mb-4">
            <div className="w-16 h-16 bg-purple-600/10 rounded-3xl mx-auto flex items-center justify-center mb-3 ring-1 ring-purple-500/30">
              <Hash className="w-8 h-8 text-purple-400" />
            </div>
            <h2 className="text-xl font-extrabold text-white">Welcome to #{activeChannel?.name}!</h2>
            <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
              This is the start of the #{activeChannel?.name} channel. Genuine messages earn LINKORA points and build streaks!
            </p>
          </div>
        )}

        {/* Messages with Date Separators in WhatsApp Mode */}
        {filteredMessages.map((msg, idx) => {
          const prev = filteredMessages[idx - 1];
          const currentLabel = formatDateLabel(msg.createdAt);
          const prevLabel = prev ? formatDateLabel(prev.createdAt) : null;
          const showDatePill = isWhatsAppMode && currentLabel !== prevLabel;

          return (
            <React.Fragment key={msg.id}>
              {showDatePill && (
                <div className="flex justify-center my-3 select-none">
                  <span className="bg-[#151C30]/95 border border-white/10 text-[11px] font-semibold text-gray-300 px-3 py-1 rounded-full shadow">
                    {currentLabel}
                  </span>
                </div>
              )}
              <MessageItem
                message={msg}
                variant={isWhatsAppMode ? 'whatsapp' : 'discord'}
                onReply={(m) => setReplyingTo(m)}
                onEdit={editMessage}
                onDelete={deleteMessage}
                onReact={toggleReaction}
                onPin={togglePin}
              />
            </React.Fragment>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicators */}
      {currentTypingUsers.length > 0 && (
        <div className="px-5 py-1.5 text-xs text-emerald-400 italic flex items-center space-x-1.5 animate-pulse bg-[#0B0E17]">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
          <span>
            {currentTypingUsers.join(', ')} {currentTypingUsers.length === 1 ? 'is' : 'are'} typing...
          </span>
        </div>
      )}

      {/* Message Composer */}
      <MessageComposer
        placeholder={`Message ${activeChannel ? '#' + activeChannel.name : activeConversation?.displayName || 'User'}...`}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        onSendMessage={handleSendMessage}
        onStartTyping={() => {
          if (currentTargetId) socketService.startTyping(currentTargetType, currentTargetId);
        }}
        onStopTyping={() => {
          if (currentTargetId) socketService.stopTyping(currentTargetType, currentTargetId);
        }}
      />
    </div>
  );
};
