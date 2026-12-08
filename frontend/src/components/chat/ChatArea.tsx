import React, { useState, useEffect, useRef } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { socketService } from '../../services/socket';
import { MessageItem } from './MessageItem';
import { MessageComposer } from './MessageComposer';
import { Message } from '../../types';
import { Hash, Pin, Search, Bell, Users, MessageSquare, Sparkles } from 'lucide-react';

interface Props {
  onToggleMembers?: () => void;
}

export const ChatArea: React.FC<Props> = ({ onToggleMembers }) => {
  const { activeServer, activeChannel, activeView } = useServerStore();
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
  const { user } = useAuthStore();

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

  if (!activeChannel && !activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0B0E17] p-8 text-center select-none">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600/20 to-indigo-600/20 border border-purple-500/30 flex items-center justify-center mb-6 shadow-2xl shadow-purple-500/10">
          <img src="/linkora-logo.svg" alt="LINKORA" className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight mb-2">
          Connect More. Earn Together.
        </h2>
        <p className="text-sm text-gray-400 max-w-md mb-8">
          Welcome to LINKORA! Choose a community server channel on the left to start chatting and earning reward points, or initiate a direct conversation.
        </p>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => useServerStore.getState().setActiveView('dms')}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm transition shadow-lg shadow-purple-600/25 flex items-center space-x-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Open Direct Messages</span>
          </button>
          <button
            onClick={() => useServerStore.getState().setActiveView('rewards')}
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-semibold text-sm transition flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Reward Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] min-w-0 z-10">
      {/* Top Header */}
      <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between shadow-sm select-none">
        <div className="flex items-center space-x-2.5 min-w-0">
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
              <MessageSquare className="w-5 h-5 text-purple-400 flex-shrink-0" />
              <span className="font-bold text-white text-sm truncate">{activeConversation.displayName}</span>
              <span className="text-xs text-gray-400">Direct Conversation</span>
            </>
          ) : null}
        </div>

        {/* Header Right Action Icons */}
        <div className="flex items-center space-x-2">
          {/* Pinned Messages Toggle */}
          <button
            onClick={() => setShowPinnedOnly(!showPinnedOnly)}
            className={`p-1.5 rounded-lg transition ${
              showPinnedOnly ? 'bg-amber-500/20 text-amber-400' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            title="Pinned Messages"
          >
            <Pin className="w-4 h-4" />
          </button>

          {/* Search Toggle */}
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-1.5 rounded-lg transition ${
              showSearch ? 'bg-purple-600/20 text-purple-400' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            title="Search Messages"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Toggle Members Sidebar */}
          {onToggleMembers && activeServer && (
            <button
              onClick={onToggleMembers}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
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
            placeholder="Search channel messages or authors..."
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
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* Welcome Header */}
        <div className="px-4 py-8 text-center select-none border-b border-white/5 mb-4">
          <div className="w-16 h-16 bg-purple-600/10 rounded-3xl mx-auto flex items-center justify-center mb-3 ring-1 ring-purple-500/30">
            {activeChannel ? (
              <Hash className="w-8 h-8 text-purple-400" />
            ) : (
              <MessageSquare className="w-8 h-8 text-purple-400" />
            )}
          </div>
          <h2 className="text-xl font-extrabold text-white">
            Welcome to {activeChannel ? `#${activeChannel.name}` : activeConversation?.displayName}!
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            This is the start of the {activeChannel ? `#${activeChannel.name}` : 'conversation'} channel. Genuine messages earn LINKORA points and build streaks!
          </p>
        </div>

        {/* Message Items */}
        {filteredMessages.map((msg) => (
          <MessageItem
            key={msg.id}
            message={msg}
            onReply={(m) => setReplyingTo(m)}
            onEdit={editMessage}
            onDelete={deleteMessage}
            onReact={toggleReaction}
            onPin={togglePin}
          />
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicators */}
      {currentTypingUsers.length > 0 && (
        <div className="px-5 py-1 text-xs text-purple-400 italic flex items-center space-x-1.5 animate-pulse">
          <span className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
          <span>
            {currentTypingUsers.join(', ')} {currentTypingUsers.length === 1 ? 'is' : 'are'} typing...
          </span>
        </div>
      )}

      {/* Message Composer */}
      <MessageComposer
        placeholder={`Message ${activeChannel ? '#' + activeChannel.name : '@' + (activeConversation?.displayName || 'User')}...`}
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
