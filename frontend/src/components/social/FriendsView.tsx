import React, { useState, useEffect } from 'react';
import { useFriendStore } from '../../store/useFriendStore';
import { useChatStore } from '../../store/useChatStore';
import { useServerStore } from '../../store/useServerStore';
import { api } from '../../services/api';
import { Users, UserPlus, MessageSquare, Check, X, Search, Shield, Trophy } from 'lucide-react';

export const FriendsView: React.FC = () => {
  const { friends, loadFriends, sendFriendRequest, respondFriendRequest, removeFriend } = useFriendStore();
  const { loadConversations, selectConversation } = useChatStore();
  const { setActiveView } = useServerStore();

  const [activeTab, setActiveTab] = useState<'online' | 'all' | 'pending' | 'add'>('online');
  const [addUsername, setAddUsername] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    loadFriends();
  }, []);

  const handleSendRequest = async () => {
    if (!addUsername.trim()) return;
    try {
      await sendFriendRequest(addUsername.trim());
      setFeedback({ type: 'success', msg: `Friend request sent to @${addUsername}!` });
      setAddUsername('');
    } catch (err: any) {
      setFeedback({ type: 'error', msg: err.message || 'Failed to send request' });
    }
  };

  const handleStartDM = async (targetUserId: string) => {
    try {
      const res: any = await api.post('/conversations/direct', { targetUserId });
      await loadConversations();
      setActiveView('dms');
      selectConversation(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const acceptedFriends = friends.filter((f) => f.status === 'ACCEPTED');
  const onlineFriends = acceptedFriends.filter((f) => f.friend.presence !== 'OFFLINE');
  const pendingRequests = friends.filter((f) => f.status === 'PENDING');

  const displayedFriends = (
    activeTab === 'online' ? onlineFriends : acceptedFriends
  ).filter((f) =>
    searchFilter
      ? f.friend.username.toLowerCase().includes(searchFilter.toLowerCase()) ||
        f.friend.displayName.toLowerCase().includes(searchFilter.toLowerCase())
      : true
  );

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] select-none z-10 overflow-hidden">
      {/* Top Navigation Bar */}
      <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-white font-bold text-sm pr-2 border-r border-white/10">
            <Users className="w-5 h-5 text-purple-400" />
            <span>Friends</span>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('online')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                activeTab === 'online'
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Online ({onlineFriends.length})
            </button>

            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                activeTab === 'all'
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              All ({acceptedFriends.length})
            </button>

            <button
              onClick={() => setActiveTab('pending')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition relative ${
                activeTab === 'pending'
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Pending
              {pendingRequests.length > 0 && (
                <span className="ml-1.5 bg-rose-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {pendingRequests.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('add')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                activeTab === 'add'
                  ? 'bg-emerald-600 text-white'
                  : 'text-emerald-400 hover:bg-emerald-600/20'
              }`}
            >
              Add Friend
            </button>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'add' ? (
          <div className="max-w-xl mx-auto space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">Add a Friend</h2>
              <p className="text-xs text-gray-400 mt-1">
                You can add friends with their LINKORA username. Both users earn community rewards on connection!
              </p>
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  feedback.type === 'success'
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                }`}
              >
                {feedback.msg}
              </div>
            )}

            <div className="flex items-center space-x-2 bg-[#151C30] border border-white/10 rounded-2xl p-2 focus-within:border-purple-500/60">
              <input
                type="text"
                value={addUsername}
                onChange={(e) => setAddUsername(e.target.value)}
                placeholder="Enter a username (e.g. maya or alex)..."
                className="flex-1 bg-transparent border-none text-sm text-white placeholder-gray-500 focus:outline-none px-2"
              />
              <button
                onClick={handleSendRequest}
                disabled={!addUsername.trim()}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
              >
                Send Friend Request
              </button>
            </div>
          </div>
        ) : activeTab === 'pending' ? (
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Pending Requests ({pendingRequests.length})
            </h2>

            {pendingRequests.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">No pending requests</div>
            ) : (
              pendingRequests.map((req) => (
                <div
                  key={req.friendshipId}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#111625] border border-white/5"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={req.friend.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${req.friend.username}`}
                      alt={req.friend.username}
                      className="w-10 h-10 rounded-full object-cover bg-[#181F38]"
                    />
                    <div>
                      <div className="text-sm font-bold text-white">{req.friend.displayName}</div>
                      <div className="text-xs text-gray-400">@{req.friend.username}</div>
                    </div>
                  </div>

                  {req.isSender ? (
                    <span className="text-xs text-gray-500 italic">Outgoing request sent</span>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => respondFriendRequest(req.friendshipId, true)}
                        className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition shadow"
                        title="Accept"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => respondFriendRequest(req.friendshipId, false)}
                        className="p-2 bg-rose-600/30 hover:bg-rose-600 text-rose-300 hover:text-white rounded-xl transition"
                        title="Decline"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Search Box */}
            <div className="flex items-center space-x-2 bg-[#111625] border border-white/5 rounded-2xl p-2.5">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search friends..."
                className="flex-1 bg-transparent border-none text-xs text-white placeholder-gray-500 focus:outline-none"
              />
            </div>

            {/* Friends Count Header */}
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              {activeTab === 'online' ? 'Online' : 'All'} Friends — {displayedFriends.length}
            </div>

            {/* Friends List */}
            <div className="space-y-1">
              {displayedFriends.map((f) => (
                <div
                  key={f.friendshipId}
                  className="flex items-center justify-between p-3 rounded-2xl hover:bg-white/[0.03] transition border border-transparent hover:border-white/5 group"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="relative">
                      <img
                        src={f.friend.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${f.friend.username}`}
                        alt={f.friend.username}
                        className="w-10 h-10 rounded-full object-cover bg-[#181F38]"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-[#0B0E17] ${
                          f.friend.presence === 'ONLINE'
                            ? 'bg-emerald-500'
                            : f.friend.presence === 'IDLE'
                            ? 'bg-amber-500'
                            : f.friend.presence === 'DND'
                            ? 'bg-rose-500'
                            : 'bg-gray-500'
                        }`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-white">{f.friend.displayName}</span>
                        <span className="text-xs text-gray-400">@{f.friend.username}</span>
                        <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded">
                          Lv.{f.friend.level}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {f.friend.customStatus || f.friend.presence}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleStartDM(f.friend.id)}
                      className="p-2 rounded-xl bg-[#151C30] hover:bg-purple-600 text-gray-300 hover:text-white transition shadow"
                      title="Send Message"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeFriend(f.friendshipId)}
                      className="opacity-0 group-hover:opacity-100 p-2 rounded-xl bg-[#151C30] hover:bg-rose-600 text-gray-400 hover:text-white transition"
                      title="Remove Friend"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
