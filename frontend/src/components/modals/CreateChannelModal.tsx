import React, { useState } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { X, Hash, Volume2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateChannelModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { activeServer, createChannel } = useServerStore();
  const [name, setName] = useState('');
  const [type, setType] = useState<'TEXT' | 'VOICE'>('TEXT');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !activeServer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await createChannel({
        serverId: activeServer.id,
        name: name.trim(),
        type,
      });
      setName('');
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to create channel');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-lg">
            <span>Create Channel</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-300 block mb-2">Channel Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('TEXT')}
                className={`p-3 rounded-xl border text-left text-xs transition flex items-center space-x-2.5 ${
                  type === 'TEXT'
                    ? 'bg-purple-600/20 border-purple-500/50 text-white'
                    : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <Hash className="w-5 h-5 text-purple-400" />
                <div>
                  <div className="font-bold">Text Channel</div>
                  <div className="text-[10px] text-gray-400">Post messages, links & reactions</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setType('VOICE')}
                className={`p-3 rounded-xl border text-left text-xs transition flex items-center space-x-2.5 ${
                  type === 'VOICE'
                    ? 'bg-purple-600/20 border-purple-500/50 text-white'
                    : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <Volume2 className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="font-bold">Voice Room</div>
                  <div className="text-[10px] text-gray-400">Low-latency WebRTC voice & video</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Channel Name</label>
            <div className="flex items-center bg-[#151C30] border border-white/10 rounded-xl px-3 focus-within:border-purple-500">
              <span className="text-gray-400 mr-2 text-sm">{type === 'TEXT' ? '#' : '🎙️'}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="new-channel"
                required
                className="w-full bg-transparent py-3 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
            >
              {isSubmitting ? 'Creating...' : 'Create Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
