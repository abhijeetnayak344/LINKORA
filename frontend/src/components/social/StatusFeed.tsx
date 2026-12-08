import React, { useState, useEffect } from 'react';
import { useStatusStore } from '../../store/useStatusStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useChatStore } from '../../store/useChatStore';
import { useServerStore } from '../../store/useServerStore';
import { api } from '../../services/api';
import { Plus, X, Smile, Send, ChevronLeft, ChevronRight, Eye, Sparkles } from 'lucide-react';
import { StatusFeedUser } from '../../types';

const BG_GRADIENTS = [
  'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
  'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)',
  'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
  'linear-gradient(135deg, #10B981 0%, #3B82F6 100%)',
  'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
];

export const StatusFeed: React.FC = () => {
  const {
    feed,
    activeStoryUser,
    activeStoryIndex,
    loadFeed,
    createStatus,
    openStory,
    closeStory,
    nextStory,
    prevStory,
    reactToStatus,
  } = useStatusStore();

  const { user } = useAuthStore();
  const { loadConversations, selectConversation } = useChatStore();
  const { setActiveView } = useServerStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [caption, setCaption] = useState('');
  const [selectedGradient, setSelectedGradient] = useState(BG_GRADIENTS[0]);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    loadFeed();
  }, []);

  const handleCreateStatus = async () => {
    if (!caption.trim()) return;
    await createStatus({
      mediaType: 'TEXT',
      caption,
      textBackground: selectedGradient,
    });
    setCaption('');
    setShowCreateModal(false);
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !activeStoryUser) return;
    const currentStatus = activeStoryUser.statuses[activeStoryIndex];

    try {
      const res: any = await api.post('/conversations/direct', {
        targetUserId: activeStoryUser.user.id,
      });
      await loadConversations();
      await api.post('/messages', {
        conversationId: res.data.id,
        content: `Replied to status: "${currentStatus.caption}":\n${replyText}`,
      });
      setReplyText('');
      closeStory();
      setActiveView('dms');
      selectConversation(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const myFeed = feed.find((f) => f.isSelf);
  const otherFeeds = feed.filter((f) => !f.isSelf);

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] overflow-y-auto p-6 select-none z-10 space-y-6">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-pink-400" />
            <span>24-Hour Social Status Stories</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            WhatsApp-inspired disappearing stories. Disappears after 24 hours. React, view receipts & reply.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg transition flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Post My Status</span>
        </button>
      </div>

      {/* Stories Tray */}
      <div className="flex items-center space-x-4 overflow-x-auto py-2 no-scrollbar">
        {/* My Status Card */}
        <div
          onClick={() => (myFeed ? openStory(myFeed) : setShowCreateModal(true))}
          className="flex flex-col items-center space-y-1.5 cursor-pointer group flex-shrink-0"
        >
          <div className="relative p-0.5 rounded-full ring-2 ring-pink-500 ring-offset-2 ring-offset-[#0B0E17]">
            <img
              src={user?.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username}`}
              alt={user?.username}
              className="w-16 h-16 rounded-full object-cover bg-[#181F38]"
            />
            <span className="absolute bottom-0 right-0 bg-pink-500 text-white p-1 rounded-full shadow-md">
              <Plus className="w-3 h-3" />
            </span>
          </div>
          <span className="text-xs font-semibold text-white max-w-[80px] truncate text-center">
            My Status
          </span>
        </div>

        {/* Other Users' Stories */}
        {otherFeeds.map((feedItem) => {
          const hasUnviewed = !feedItem.allViewed;
          return (
            <div
              key={feedItem.user.id}
              onClick={() => openStory(feedItem)}
              className="flex flex-col items-center space-y-1.5 cursor-pointer group flex-shrink-0"
            >
              <div
                className={`p-0.5 rounded-full ring-2 ring-offset-2 ring-offset-[#0B0E17] transition transform group-hover:scale-105 ${
                  hasUnviewed
                    ? 'ring-gradient ring-pink-500 shadow-md shadow-pink-500/20'
                    : 'ring-gray-600 opacity-60'
                }`}
              >
                <img
                  src={feedItem.user.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${feedItem.user.username}`}
                  alt={feedItem.user.username}
                  className="w-16 h-16 rounded-full object-cover bg-[#181F38]"
                />
              </div>
              <span className="text-xs font-medium text-gray-200 max-w-[80px] truncate text-center">
                {feedItem.user.profile?.displayName || feedItem.user.username}
              </span>
            </div>
          );
        })}
      </div>

      {/* Grid of recent updates */}
      <div className="mt-8">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
          Recent Status Updates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {feed.flatMap((f) =>
            f.statuses.map((st) => (
              <div
                key={st.id}
                onClick={() => openStory(f, f.statuses.indexOf(st))}
                className="relative h-60 rounded-3xl p-5 flex flex-col justify-between cursor-pointer overflow-hidden shadow-xl transition transform hover:-translate-y-1"
                style={{ background: st.textBackground || BG_GRADIENTS[0] }}
              >
                {/* User info */}
                <div className="flex items-center space-x-2.5 z-10 bg-black/30 backdrop-blur-md p-2 rounded-2xl w-fit">
                  <img
                    src={f.user.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${f.user.username}`}
                    alt={f.user.username}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-xs font-bold text-white leading-none">
                      {f.user.profile?.displayName || f.user.username}
                    </div>
                    <div className="text-[10px] text-gray-300 mt-0.5">
                      {new Date(st.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Caption / Content */}
                <div className="text-base font-extrabold text-white z-10 break-words leading-relaxed drop-shadow-md">
                  {st.caption}
                </div>

                {/* Footer views */}
                <div className="flex items-center justify-between text-xs text-white/80 z-10 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-xl">
                  <span className="flex items-center space-x-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{st.views?.length || 0} views</span>
                  </span>
                  <span>Disappears in 24h</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Status Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create 24h Status Story</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview Box */}
            <div
              className="h-56 rounded-2xl p-5 flex items-center justify-center text-center text-white font-bold text-lg shadow-inner"
              style={{ background: selectedGradient }}
            >
              {caption || 'Type your status text...'}
            </div>

            {/* Textarea */}
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What's on your mind? Share thoughts, quotes or updates..."
              className="w-full bg-[#151C30] border border-white/10 rounded-2xl p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
              rows={3}
            />

            {/* Gradient Selector */}
            <div>
              <div className="text-xs font-semibold text-gray-400 mb-2">Select Theme Gradient:</div>
              <div className="flex space-x-2">
                {BG_GRADIENTS.map((grad, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedGradient(grad)}
                    className={`w-8 h-8 rounded-full border-2 transition ${
                      selectedGradient === grad ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ background: grad }}
                  />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateStatus}
                disabled={!caption.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-5 py-2 rounded-xl transition"
              >
                Post Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStoryUser && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-sm w-full h-[600px] rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between p-6"
            style={{
              background:
                activeStoryUser.statuses[activeStoryIndex]?.textBackground || BG_GRADIENTS[0],
            }}
          >
            {/* Top Navigation & User Header */}
            <div className="space-y-3 z-10">
              {/* Progress bars */}
              <div className="flex space-x-1 w-full">
                {activeStoryUser.statuses.map((_, idx) => (
                  <div key={idx} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-white transition-all duration-300 ${
                        idx < activeStoryIndex ? 'w-full' : idx === activeStoryIndex ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* Author & Close */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                  <img
                    src={activeStoryUser.user.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${activeStoryUser.user.username}`}
                    alt={activeStoryUser.user.username}
                    className="w-8 h-8 rounded-full object-cover bg-[#181F38]"
                  />
                  <div>
                    <div className="text-xs font-bold leading-none">
                      {activeStoryUser.user.profile?.displayName || activeStoryUser.user.username}
                    </div>
                    <div className="text-[10px] text-white/70 mt-0.5">
                      {new Date(activeStoryUser.statuses[activeStoryIndex]?.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
                <button onClick={closeStory} className="text-white hover:opacity-80">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Story Text */}
            <div className="text-center font-black text-2xl text-white break-words drop-shadow-lg px-2 z-10 leading-relaxed">
              {activeStoryUser.statuses[activeStoryIndex]?.caption}
            </div>

            {/* Bottom Actions: Emoji reaction & Reply field */}
            <div className="space-y-3 z-10">
              {/* Quick emojis */}
              <div className="flex justify-center space-x-3 bg-black/30 backdrop-blur-md py-1.5 px-3 rounded-full w-fit mx-auto">
                {['❤️', '🔥', '😂', '👏', '🎉', '💜'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => reactToStatus(activeStoryUser.statuses[activeStoryIndex]?.id, emoji)}
                    className="hover:scale-125 transition text-lg"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Reply Input */}
              {!activeStoryUser.isSelf && (
                <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-md rounded-2xl p-2 border border-white/20">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Reply to status..."
                    className="flex-1 bg-transparent border-none text-xs text-white placeholder-white/60 focus:outline-none px-2"
                  />
                  <button
                    onClick={handleSendReply}
                    className="p-1.5 bg-white text-purple-900 rounded-xl hover:scale-105 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Left / Right Nav Click zones */}
            <button
              onClick={prevStory}
              className="absolute left-2 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextStory}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
