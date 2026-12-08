import React, { useState, useEffect } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { api } from '../../services/api';
import { Compass, X, Users, Hash, Check } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ServerDiscoveryModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { joinServer } = useServerStore();
  const [publicServers, setPublicServers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [joiningId, setJoiningId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadPublicServers();
    }
  }, [isOpen]);

  const loadPublicServers = async () => {
    try {
      const res: any = await api.get('/servers/discover');
      setPublicServers(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  const handleJoin = async (server: any) => {
    setJoiningId(server.id);
    try {
      await joinServer(server.inviteCode);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to join');
    } finally {
      setJoiningId(null);
    }
  };

  const filtered = publicServers.filter((s) =>
    search ? s.name.toLowerCase().includes(search.toLowerCase()) || s.description?.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-lg">
            <Compass className="w-6 h-6 text-cyan-400" />
            <span>Discover Communities</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by community name or keywords..."
          className="w-full bg-[#151C30] border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
        />

        {/* Server Cards Grid */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-2xl bg-[#151C30] border border-white/5 hover:border-cyan-500/30 flex items-center justify-between transition group"
            >
              <div className="flex items-center space-x-4">
                <img
                  src={s.iconUrl || `https://api.dicebear.com/7.x/identicon/svg?seed=${s.name}`}
                  alt={s.name}
                  className="w-14 h-14 rounded-2xl object-cover bg-[#181F38]"
                />
                <div>
                  <h3 className="font-bold text-sm text-white group-hover:text-cyan-400 transition">
                    {s.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5 max-w-md line-clamp-1">
                    {s.description || 'Welcome to this LINKORA community!'}
                  </p>
                  <div className="flex items-center space-x-3 text-[11px] text-gray-500 mt-2">
                    <span className="flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>{s.memberCount} members</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Hash className="w-3.5 h-3.5" />
                      <span>{s.channelCount} channels</span>
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleJoin(s)}
                disabled={joiningId === s.id}
                className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow shadow-cyan-600/20"
              >
                {joiningId === s.id ? 'Joining...' : 'Join Server'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
