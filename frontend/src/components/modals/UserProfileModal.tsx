import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { X, User as UserIcon, Sparkles, Check } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuthStore();

  const [displayName, setDisplayName] = useState(user?.profile?.displayName || user?.username || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [customStatus, setCustomStatus] = useState(user?.profile?.customStatus || '');
  const [presence, setPresence] = useState(user?.profile?.presence || 'ONLINE');
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen || !user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);

    try {
      await updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
        customStatus: customStatus.trim(),
        presence: presence as any,
      });
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1000);
    } catch (e: any) {
      alert(e.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111625] border border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-lg">
            <UserIcon className="w-5 h-5 text-purple-400" />
            <span>Edit Profile</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {savedSuccess && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>Profile updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Custom Status</label>
            <input
              type="text"
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              placeholder="e.g. ⚡ Connecting on Linkora"
              className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Presence</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { key: 'ONLINE', label: 'Online', color: 'bg-emerald-500' },
                { key: 'IDLE', label: 'Idle', color: 'bg-amber-500' },
                { key: 'DND', label: 'Do Not Disturb', color: 'bg-rose-500' },
                { key: 'OFFLINE', label: 'Invisible', color: 'bg-gray-500' },
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPresence(p.key as any)}
                  className={`p-2 rounded-xl border text-center text-xs transition flex flex-col items-center space-y-1 ${
                    presence === p.key
                      ? 'bg-purple-600/20 border-purple-500/50 text-white font-bold'
                      : 'bg-[#151C30] border-white/5 text-gray-400 hover:bg-white/5'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                  <span className="text-[10px] truncate">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">About Me (Bio)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others a little about yourself..."
              rows={3}
              className="w-full bg-[#151C30] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500 resize-none"
            />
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
              disabled={isSaving}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
