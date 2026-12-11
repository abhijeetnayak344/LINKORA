import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useChatStore } from '../../store/useChatStore';
import { useServerStore } from '../../store/useServerStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useFriendStore } from '../../store/useFriendStore';
import { Avatar } from '../common/Avatar';
import { User } from '../../types';
import { X, Search, MessageCircle, Users, Check, Link2, Copy, UserPlus, ShieldCheck } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const NewChatModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { startDirectChat, createGroupChat } = useChatStore();
  const { selectServer, setActiveView } = useServerStore();
  const { user } = useAuthStore();
  const { sendFriendRequest } = useFriendStore();

  const [mode, setMode] = useState<'direct' | 'group'>('direct');
  const [query, setQuery] = useState('');
  const [contacts, setContacts] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [copiedLink, setCopiedLink] = useState(false);
  const [addUsername, setAddUsername] = useState('');
  const [friendStatus, setFriendStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const personalInviteLink = user?.inviteCode
    ? `${window.location.origin}/?invite=${user.inviteCode}`
    : '';

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const fetchContacts = async () => {
      setLoading(true);
      try {
        const res: any = await api.get(`/users/directory?q=${encodeURIComponent(query)}`);
        if (active) setContacts(res.data || []);
      } catch {
        if (active) setContacts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    const timer = setTimeout(fetchContacts, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOpen, query]);

  if (!isOpen) return null;

  const handleCopyInviteLink = () => {
    if (!personalInviteLink) return;
    navigator.clipboard.writeText(personalInviteLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSendFriendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addUsername.trim()) return;
    setFriendStatus(null);
    try {
      await sendFriendRequest(addUsername.trim().replace(/^@+/, ''));
      setFriendStatus({
        type: 'success',
        msg: `Invite request sent to @${addUsername.trim().replace(/^@+/, '')}. Once they accept, you can chat!`,
      });
      setAddUsername('');
    } catch (err: any) {
      setFriendStatus({ type: 'error', msg: err.message || 'Could not send friend request' });
    }
  };

  const handleStartDirect = async (targetUserId: string) => {
    setSubmitting(true);
    setError('');
    try {
      selectServer(null);
      setActiveView('dms');
      await startDirectChat(targetUserId);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Could not start chat');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      setError('Please enter a group chat name');
      return;
    }
    if (selectedIds.length === 0) {
      setError('Select at least 1 contact for the group');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      selectServer(null);
      setActiveView('dms');
      await createGroupChat(groupName.trim(), selectedIds);
      setGroupName('');
      setSelectedIds([]);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Could not create group chat');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-white flex items-center space-x-2">
              <MessageCircle className="w-5 h-5 text-purple-400" />
              <span>Private Contacts &amp; Invite</span>
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5 flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Only people with your link or accepted request can chat with you.</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shareable Personal Invite Link Card */}
        {personalInviteLink && (
          <div className="mx-5 mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                <Link2 className="w-3.5 h-3.5 text-purple-300" />
                <span>Share Your Personal Chat Link</span>
              </span>
              <span className="text-[10px] text-emerald-300 font-semibold">Auto-Connects</span>
            </div>
            <p className="text-[11px] text-gray-300">
              Send this link to someone. Once they create an account or sign in, you two are connected privately!
            </p>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={personalInviteLink}
                className="flex-1 bg-[#0A0D16] border border-white/10 rounded-xl px-2.5 py-1.5 text-[11px] text-purple-200 font-mono focus:outline-none select-all"
              />
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center space-x-1 flex-shrink-0"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1.5 bg-[#0A0D16] p-1 rounded-xl border border-white/5">
            <button
              onClick={() => {
                setMode('direct');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                mode === 'direct' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Direct Chat</span>
            </button>
            <button
              onClick={() => {
                setMode('group');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                mode === 'group' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>New Group</span>
            </button>
          </div>
        </div>

        {/* Group Name input */}
        {mode === 'group' && (
          <div className="px-5 pt-3">
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group name (e.g. Squad Chat, Besties)..."
              className="w-full bg-[#151C30] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
          </div>
        )}

        {/* Search Contacts Input */}
        <div className="px-5 pt-3">
          <div className="flex items-center space-x-2 bg-[#151C30] border border-white/10 rounded-xl px-3 py-2 focus-within:border-purple-500">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter your connected contacts..."
              className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Contacts List (Accepted Friends Only!) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
            Your Contacts ({contacts.length})
          </div>
          {loading ? (
            <div className="text-center py-6 text-xs text-gray-400">Loading your contacts...</div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-6 px-3 rounded-2xl bg-[#151C30]/50 border border-white/5 text-xs text-gray-400 space-y-1.5">
              <div className="font-bold text-gray-200">No contacts connected yet</div>
              <p className="text-[11px] text-gray-400">
                Share your invite link above or send a request by exact User ID below. Strangers cannot message you without permission.
              </p>
            </div>
          ) : (
            contacts.map((u) => {
              const isSelected = selectedIds.includes(u.id);
              const presence = u.profile?.presence || 'OFFLINE';
              const displayName = u.profile?.displayName || u.username;
              return (
                <button
                  key={u.id}
                  disabled={submitting}
                  onClick={() => (mode === 'direct' ? handleStartDirect(u.id) : toggleMember(u.id))}
                  className={`w-full flex items-center justify-between p-2.5 rounded-2xl border transition text-left ${
                    isSelected
                      ? 'bg-purple-600/20 border-purple-500/50'
                      : 'bg-[#151C30]/70 border-white/5 hover:border-purple-500/40 hover:bg-[#151C30]'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="relative flex-shrink-0">
                      <Avatar src={u.profile?.avatarUrl} name={displayName} sizeClass="w-10 h-10" />
                      <span
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#111625] ${
                          presence === 'ONLINE'
                            ? 'bg-emerald-500'
                            : presence === 'IDLE'
                            ? 'bg-amber-500'
                            : presence === 'DND'
                            ? 'bg-rose-500'
                            : 'bg-gray-500'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{displayName}</div>
                      <div className="text-[11px] text-gray-400 truncate">
                        @{u.username} • {presence === 'ONLINE' ? 'Online' : u.profile?.customStatus || 'Connected'}
                      </div>
                    </div>
                  </div>

                  {mode === 'direct' ? (
                    <span className="text-[11px] font-bold text-purple-300 bg-purple-500/15 px-2.5 py-1 rounded-lg">
                      Chat
                    </span>
                  ) : (
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                        isSelected
                          ? 'bg-purple-600 border-purple-400 text-white'
                          : 'border-white/20 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Add Contact by Exact User ID (Friend Request) */}
        {mode === 'direct' && (
          <form onSubmit={handleSendFriendRequest} className="p-4 border-t border-white/5 bg-[#0A0D16] space-y-2">
            <div className="text-[11px] font-bold text-gray-400 flex items-center space-x-1">
              <UserPlus className="w-3.5 h-3.5 text-purple-400" />
              <span>Or Request Contact by Exact User ID</span>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={addUsername}
                onChange={(e) => setAddUsername(e.target.value)}
                placeholder="Enter exact @username (e.g. maya)"
                className="flex-1 bg-[#151C30] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                disabled={!addUsername.trim()}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition"
              >
                Send Request
              </button>
            </div>
            {friendStatus && (
              <div
                className={`text-[11px] ${
                  friendStatus.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {friendStatus.msg}
              </div>
            )}
          </form>
        )}

        {/* Footer for Group Create */}
        {mode === 'group' && (
          <div className="p-4 border-t border-white/5 bg-[#0A0D16]">
            <button
              onClick={handleCreateGroup}
              disabled={submitting || selectedIds.length === 0 || !groupName.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg transition"
            >
              {submitting ? 'Creating Group...' : `Create Group (${selectedIds.length} selected)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
