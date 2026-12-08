import React from 'react';
import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { ShieldAlert, Shield, Crown, MessageSquare } from 'lucide-react';
import { api } from '../../services/api';

export const MemberSidebar: React.FC = () => {
  const { activeServer, setActiveView } = useServerStore();
  const { loadConversations, selectConversation } = useChatStore();

  if (!activeServer?.members || activeServer.members.length === 0) {
    return null;
  }

  const onlineMembers = activeServer.members.filter(
    (m) => m.user.profile?.presence === 'ONLINE' || m.user.profile?.presence === 'IDLE' || m.user.profile?.presence === 'DND'
  );
  const offlineMembers = activeServer.members.filter(
    (m) => !m.user.profile?.presence || m.user.profile?.presence === 'OFFLINE'
  );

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

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
        return (
          <span title="Server Owner">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
          </span>
        );
      case 'ADMIN':
        return (
          <span title="Administrator">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          </span>
        );
      case 'MODERATOR':
        return (
          <span title="Moderator">
            <Shield className="w-3.5 h-3.5 text-purple-400" />
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="w-60 bg-[#0E1322] border-l border-white/5 flex flex-col p-3 select-none flex-shrink-0 z-10 overflow-y-auto no-scrollbar">
      {/* Online Group */}
      <div className="mb-4">
        <div className="text-[11px] font-bold text-gray-400 tracking-wider uppercase px-2 mb-2">
          Online — {onlineMembers.length}
        </div>
        <div className="space-y-1">
          {onlineMembers.map((member) => renderMemberRow(member))}
        </div>
      </div>

      {/* Offline Group */}
      {offlineMembers.length > 0 && (
        <div>
          <div className="text-[11px] font-bold text-gray-400 tracking-wider uppercase px-2 mb-2">
            Offline — {offlineMembers.length}
          </div>
          <div className="space-y-1 opacity-60">
            {offlineMembers.map((member) => renderMemberRow(member))}
          </div>
        </div>
      )}
    </aside>
  );

  function renderMemberRow(member: any) {
    const displayName = member.nickname || member.user.profile?.displayName || member.user.username;
    const avatar = member.user.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${member.user.username}`;
    const presence = member.user.profile?.presence || 'OFFLINE';
    const isOnline = presence !== 'OFFLINE';

    return (
      <div
        key={member.id}
        className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white/5 transition group cursor-pointer"
      >
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="relative flex-shrink-0">
            <img src={avatar} alt={displayName} className="w-7 h-7 rounded-full bg-[#181F38] object-cover" />
            <span
              className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-1 ring-[#0E1322] ${
                isOnline ? 'bg-emerald-500' : 'bg-gray-500'
              }`}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-gray-200 truncate flex items-center space-x-1">
              <span className="truncate">{displayName}</span>
              {getRoleIcon(member.role)}
            </div>
            {member.user.profile?.customStatus && (
              <div className="text-[10px] text-gray-400 truncate">
                {member.user.profile.customStatus}
              </div>
            )}
          </div>
        </div>

        {/* Quick DM action button */}
        <button
          onClick={() => handleStartDM(member.user.id)}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-purple-400 transition"
          title="Direct Message"
        >
          <MessageSquare className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }
};
