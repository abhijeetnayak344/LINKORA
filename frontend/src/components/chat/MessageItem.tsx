import React, { useState } from 'react';
import { Message } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { Smile, Reply, Pin, Trash2, Edit2, Check, X, FileText, Download } from 'lucide-react';

interface Props {
  message: Message;
  onReply: (message: Message) => void;
  onEdit: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onPin: (messageId: string) => void;
}

const COMMON_EMOJIS = ['👍', '❤️', '🔥', '🚀', '✨', '😂', '🎉', '💜'];

export const MessageItem: React.FC<Props> = ({
  message,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onPin,
}) => {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const isAuthor = user?.id === message.senderId;
  const displayName = message.sender.profile?.displayName || message.sender.username;
  const avatarUrl = message.sender.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${message.sender.username}`;

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      onEdit(message.id, editContent);
      setIsEditing(false);
    }
  };

  return (
    <div className="group relative flex space-x-3.5 px-4 py-2 hover:bg-white/[0.02] transition rounded-lg">
      {/* Avatar */}
      <div className="flex-shrink-0 pt-0.5">
        <img src={avatarUrl} alt={displayName} className="w-10 h-10 rounded-full bg-[#181F38] object-cover ring-1 ring-white/10" />
      </div>

      {/* Main Body */}
      <div className="flex-1 min-w-0">
        {/* Reply Context if applicable */}
        {message.replyTo && (
          <div className="flex items-center space-x-1.5 text-xs text-gray-400 mb-1 pl-2 border-l-2 border-purple-500/40">
            <span className="font-semibold text-purple-300">
              @{message.replyTo.sender.profile?.displayName || message.replyTo.sender.username}:
            </span>
            <span className="truncate italic">{message.replyTo.content}</span>
          </div>
        )}

        {/* Sender & Timestamp & Pinned badge */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-bold text-white hover:underline cursor-pointer">{displayName}</span>
          <span className="text-[11px] text-gray-400">{formatTime(message.createdAt)}</span>
          {message.isPinned && (
            <span className="flex items-center text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded font-medium">
              <Pin className="w-2.5 h-2.5 mr-0.5 transform rotate-45" /> Pinned
            </span>
          )}
          {message.isEdited && <span className="text-[10px] text-gray-400">(edited)</span>}
        </div>

        {/* Message Content or Edit Input */}
        {isEditing ? (
          <div className="mt-1 space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-[#151C30] border border-purple-500/50 rounded-lg p-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
              rows={2}
            />
            <div className="flex items-center space-x-2 text-xs">
              <button
                onClick={handleSaveEdit}
                className="bg-purple-600 hover:bg-purple-700 text-white px-2.5 py-1 rounded-md flex items-center space-x-1"
              >
                <Check className="w-3.5 h-3.5" /> <span>Save</span>
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="bg-white/10 hover:bg-white/15 text-gray-300 px-2.5 py-1 rounded-md flex items-center space-x-1"
              >
                <X className="w-3.5 h-3.5" /> <span>Cancel</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-200 mt-0.5 break-words whitespace-pre-wrap leading-relaxed">
            {message.content}
          </div>
        )}

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-2 space-y-2">
            {message.attachments.map((att) => {
              const isImage = att.fileType.startsWith('image/');
              const isVideo = att.fileType.startsWith('video/');
              return (
                <div key={att.id} className="max-w-md rounded-xl overflow-hidden border border-white/10 bg-[#151C30]">
                  {isImage ? (
                    <img src={att.fileUrl} alt={att.fileName} className="w-full max-h-72 object-cover" />
                  ) : isVideo ? (
                    <video src={att.fileUrl} controls className="w-full max-h-72" />
                  ) : (
                    <div className="p-3 flex items-center justify-between">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-5 h-5 text-purple-400 flex-shrink-0" />
                        <span className="text-xs text-white truncate">{att.fileName}</span>
                      </div>
                      <a
                        href={att.fileUrl}
                        download
                        className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Emoji Reactions List */}
        {message.reactions && message.reactions.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {Object.entries(
              message.reactions.reduce((acc: any, r) => {
                acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                return acc;
              }, {})
            ).map(([emoji, count]) => {
              const hasReacted = message.reactions.some((r) => r.userId === user?.id && r.emoji === emoji);
              return (
                <button
                  key={emoji}
                  onClick={() => onReact(message.id, emoji)}
                  className={`flex items-center space-x-1 px-2 py-0.5 rounded-lg text-xs transition border ${
                    hasReacted
                      ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                      : 'bg-[#151C30] border-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <span>{emoji}</span>
                  <span className="text-[11px] font-bold">{count as number}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Hover Action Bar */}
      <div className="absolute right-4 -top-3.5 hidden group-hover:flex items-center bg-[#181F38] border border-white/10 rounded-lg shadow-xl px-1 py-0.5 space-x-0.5 z-10">
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition"
            title="Add Reaction"
          >
            <Smile className="w-4 h-4" />
          </button>
          {showEmojiPicker && (
            <div className="absolute right-0 bottom-8 bg-[#151C30] border border-white/10 rounded-xl p-2 shadow-2xl flex space-x-1.5 z-50">
              {COMMON_EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => {
                    onReact(message.id, e);
                    setShowEmojiPicker(false);
                  }}
                  className="hover:scale-125 transition text-base p-1"
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => onReply(message)}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition"
          title="Reply"
        >
          <Reply className="w-4 h-4" />
        </button>

        <button
          onClick={() => onPin(message.id)}
          className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-white/10 rounded-md transition"
          title="Pin Message"
        >
          <Pin className="w-4 h-4" />
        </button>

        {isAuthor && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition"
            title="Edit Message"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}

        {(isAuthor || user?.isAdmin) && (
          <button
            onClick={() => onDelete(message.id)}
            className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-white/10 rounded-md transition"
            title="Delete Message"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
