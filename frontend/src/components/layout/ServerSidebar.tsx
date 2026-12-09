import React from 'react';
import { useServerStore } from '../../store/useServerStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Plus, Compass, Sparkles, Heart, Users, Shield, CircleDot, MessageCircle, Gift } from 'lucide-react';

interface Props {
  onCreateServer: () => void;
  onDiscover: () => void;
}

export const ServerSidebar: React.FC<Props> = ({ onCreateServer, onDiscover }) => {
  const { servers, activeServer, selectServer, activeView, setActiveView } = useServerStore();
  const { conversations } = useChatStore();
  const { user } = useAuthStore();

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  return (
    <aside className="w-[72px] bg-[#07090E] border-r border-white/5 flex flex-col items-center py-3 select-none flex-shrink-0 z-30">
      {/* LINKORA WhatsApp-Style Chats (Home) */}
      <div className="relative group mb-2">
        <button
          onClick={() => {
            selectServer(null);
            setActiveView('dms');
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 relative ${
            activeView === 'dms' && !activeServer
              ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-xl shadow-lg shadow-purple-500/30'
              : 'bg-[#151C30] text-gray-300 hover:bg-purple-600 hover:text-white hover:rounded-xl'
          }`}
          title="Chats (WhatsApp Mode)"
        >
          <MessageCircle className="w-5 h-5" />
          {totalUnread > 0 && (
            <span className="absolute -top-1 -right-1 bg-emerald-500 text-black font-extrabold text-[10px] px-1.5 py-0.2 rounded-full shadow-md">
              {totalUnread > 99 ? '99+' : totalUnread}
            </span>
          )}
        </button>
        {activeView === 'dms' && !activeServer && (
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-10 bg-purple-500 rounded-r-full" />
        )}
      </div>

      {/* 24h Social Status Stories Button */}
      <div className="relative group mb-2">
        <button
          onClick={() => {
            selectServer(null);
            setActiveView('status');
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
            activeView === 'status'
              ? 'bg-gradient-to-tr from-fuchsia-600 to-pink-600 text-white rounded-xl shadow-lg shadow-pink-500/30'
              : 'bg-[#151C30] text-pink-400 hover:bg-pink-600 hover:text-white hover:rounded-xl'
          }`}
          title="24h Status Stories"
        >
          <CircleDot className="w-5 h-5 animate-pulse" />
        </button>
        {activeView === 'status' && (
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-pink-500 rounded-r-full" />
        )}
      </div>

      {/* Contacts / Friends List Button */}
      <div className="relative group mb-2">
        <button
          onClick={() => {
            selectServer(null);
            setActiveView('friends');
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
            activeView === 'friends'
              ? 'bg-purple-600 text-white rounded-xl shadow-lg shadow-purple-500/30'
              : 'bg-[#151C30] text-gray-400 hover:bg-purple-600/80 hover:text-white hover:rounded-xl'
          }`}
          title="Contacts & Friends"
        >
          <Users className="w-5 h-5" />
        </button>
        {activeView === 'friends' && (
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-purple-500 rounded-r-full" />
        )}
      </div>

      {/* Redeem Rewards Store Button */}
      <div className="relative group mb-2">
        <button
          onClick={() => {
            selectServer(null);
            setActiveView('redeem');
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 relative ${
            activeView === 'redeem'
              ? 'bg-gradient-to-tr from-pink-500 via-fuchsia-600 to-purple-600 text-white rounded-xl shadow-lg shadow-pink-500/30'
              : 'bg-[#151C30] text-fuchsia-400 hover:bg-fuchsia-600 hover:text-white hover:rounded-xl'
          }`}
          title="Redeem Rewards Shop"
        >
          <Gift className="w-5 h-5" />
        </button>
        {activeView === 'redeem' && (
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-pink-500 rounded-r-full" />
        )}
      </div>

      {/* Rewards Ecosystem Dashboard Button */}
      <div className="relative group mb-2">
        <button
          onClick={() => {
            selectServer(null);
            setActiveView('rewards');
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 relative ${
            activeView === 'rewards'
              ? 'bg-gradient-to-tr from-amber-500 to-purple-600 text-white rounded-xl shadow-lg shadow-amber-500/30'
              : 'bg-[#151C30] text-amber-400 hover:bg-amber-500 hover:text-white hover:rounded-xl'
          }`}
          title="Earn Points & Quests"
        >
          <Sparkles className="w-5 h-5" />
          {user?.rewardBalance && user.rewardBalance.currentBalance > 0 && (
            <span className="absolute -top-1 -right-1 bg-amber-500 text-black font-extrabold text-[10px] px-1.5 py-0.2 rounded-full shadow-md">
              {user.rewardBalance.currentBalance}
            </span>
          )}
        </button>
        {activeView === 'rewards' && (
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-amber-400 rounded-r-full" />
        )}
      </div>

      {/* Couple Mode Button */}
      <div className="relative group mb-2">
        <button
          onClick={() => {
            selectServer(null);
            setActiveView('couple');
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
            activeView === 'couple'
              ? 'bg-gradient-to-tr from-rose-500 to-purple-600 text-white rounded-xl shadow-lg shadow-rose-500/30'
              : 'bg-[#151C30] text-rose-400 hover:bg-rose-500 hover:text-white hover:rounded-xl'
          }`}
          title="Couple Mode & Shared Milestones"
        >
          <Heart className="w-5 h-5 fill-rose-500/20" />
        </button>
        {activeView === 'couple' && (
          <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-rose-500 rounded-r-full" />
        )}
      </div>

      {/* Admin Dashboard (if admin) */}
      {user?.isAdmin && (
        <div className="relative group mb-2">
          <button
            onClick={() => {
              selectServer(null);
              setActiveView('admin');
            }}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
              activeView === 'admin'
                ? 'bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/30'
                : 'bg-[#151C30] text-emerald-400 hover:bg-emerald-600 hover:text-white hover:rounded-xl'
            }`}
            title="System Admin & Moderation"
          >
            <Shield className="w-5 h-5" />
          </button>
          {activeView === 'admin' && (
            <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-emerald-500 rounded-r-full" />
          )}
        </div>
      )}

      {/* Divider */}
      <div className="w-8 h-[2px] bg-white/10 rounded my-2" />

      {/* Servers List */}
      <div className="flex-1 w-full flex flex-col items-center space-y-2 overflow-y-auto no-scrollbar">
        {servers.map((server) => {
          const isActive = activeServer?.id === server.id && activeView === 'channels';
          return (
            <div key={server.id} className="relative group">
              <button
                onClick={() => selectServer(server.id)}
                className={`w-12 h-12 rounded-2xl transition-all duration-200 overflow-hidden flex items-center justify-center text-white font-semibold text-sm ${
                  isActive
                    ? 'rounded-xl ring-2 ring-purple-500 shadow-lg shadow-purple-500/40 bg-purple-700'
                    : 'rounded-2xl bg-[#151C30] hover:rounded-xl hover:bg-purple-600/80'
                }`}
                title={server.name}
              >
                {server.iconUrl ? (
                  <img src={server.iconUrl} alt={server.name} className="w-full h-full object-cover" />
                ) : (
                  server.name.substring(0, 2).toUpperCase()
                )}
              </button>

              {isActive && (
                <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-10 bg-purple-500 rounded-r-full" />
              )}
            </div>
          );
        })}

        {/* Create Server (+) */}
        <button
          onClick={onCreateServer}
          className="w-12 h-12 rounded-2xl bg-[#151C30] text-purple-400 hover:bg-emerald-600 hover:text-white hover:rounded-xl transition-all duration-200 flex items-center justify-center"
          title="Create a Community Server"
        >
          <Plus className="w-6 h-6" />
        </button>

        {/* Discover Communities (Compass) */}
        <button
          onClick={onDiscover}
          className="w-12 h-12 rounded-2xl bg-[#151C30] text-cyan-400 hover:bg-cyan-600 hover:text-white hover:rounded-xl transition-all duration-200 flex items-center justify-center"
          title="Discover Public Communities"
        >
          <Compass className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
};
