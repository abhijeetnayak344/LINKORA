import React, { useState } from 'react';
import { useServerStore } from '../../store/useServerStore';
import { X, Server as ServerIcon, Globe, Lock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateServerModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { createServer } = useServerStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await createServer({
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
      setName('');
      setDescription('');
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to create server');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-lg">
            <ServerIcon className="w-5 h-5 text-purple-400" />
            <span>Create Your Server</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-gray-400">
          Your server is where you and your community hang out. Make yours and start earning together!
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Server Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Neon Cyberpunks"
              required
              className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Server Topic / Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this community all about?"
              rows={2}
              className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Server Visibility</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`p-3 rounded-xl border text-left text-xs transition ${
                  isPublic
                    ? 'bg-purple-600/20 border-purple-500/50 text-white'
                    : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <Globe className="w-4 h-4 mb-1 text-purple-400" />
                <div className="font-bold">Public Server</div>
                <div className="text-[10px] text-gray-400">Discoverable by all members</div>
              </button>

              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`p-3 rounded-xl border text-left text-xs transition ${
                  !isPublic
                    ? 'bg-purple-600/20 border-purple-500/50 text-white'
                    : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <Lock className="w-4 h-4 mb-1 text-purple-400" />
                <div className="font-bold">Private Server</div>
                <div className="text-[10px] text-gray-400">Join by invite link only</div>
              </button>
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
              {isSubmitting ? 'Creating...' : 'Create Server'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
