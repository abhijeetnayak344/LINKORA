import React, { useState } from 'react';
import { Message } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { Smile, Reply, Pin, Trash2, Edit2, Check, CheckCheck, X, FileText, Download } from 'lucide-react';

interface Props {
  message: Message;
  variant?: 'discord' | 'whatsapp';
  onReply: (message: Message) => void;
  onEdit: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onPin: (messageId: string) => void;
}

const COMMON_EMOJIS = ['👍', '❤️', '🔥', '🚀', '✨', '😂', '🎉', '💜'];

export const MessageItem: React.FC<Props> = ({
  message,
  variant = 'discord',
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
  const avatarUrl =
    message.sender.profile?.avatarUrl ||
    `https://api.dicebear.com/7.x/bottts/svg?seed=${message.sender.username}`;

  const isReadByRecipient = Boolean(
    message.receipts?.some((r) => r.userId !== message.senderId && r.status === 'READ')
  );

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

  const renderReactions = (alignRight = false) => {
    if (!message.reactions || message.reactions.length === 0) return null;
    return (
      <div className={`flex flex-wrap gap-1.5 mt-1.5 ${alignRight ? 'justify-end' : ''}`}>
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
              className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs transition border ${
                hasReacted
                  ? 'bg-purple-600/25 border-purple-500/50 text-purple-200'
                  : 'bg-[#151C30] border-white/10 text-gray-300 hover:bg-white/10'
              }`}
            >
              <span>{emoji}</span>
              <span className="text-[10px] font-bold">{count as number}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderAttachments = () => {
    if (!message.attachments || message.attachments.length === 0) return null;
    return (
      <div className="mt-2 space-y-2">
        {message.attachments.map((att) => {
          const isImage = att.fileType.startsWith('image/');
          const isVideo = att.fileType.startsWith('video/');
          return (
            <div key={att.id} className="max-w-xs md:max-w-sm rounded-xl overflow-hidden border border-white/10 bg-[#0E1322]">
              {isImage ? (
                <img src={att.fileUrl} alt={att.fileName} className="w-full max-h-64 object-cover" />
              ) : isVideo ? (
                <video src={att.fileUrl} controls className="w-full max-h-64" />
              ) : (
                <div className="p-2.5 flex items-center justify-between space-x-2">
                  <div className="flex items-center space-x-2 truncate">
                    <FileText className="w-4 h-4 text-purple-400 flex-shrink-0" />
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
    );
  };

  const renderHoverActions = (isRightAligned = false) => (
    <div
      className={`absolute ${
        isRightAligned ? 'right-4' : 'left-12'
      } -top-4 hidden group-hover:flex items-center bg-[#181F38] border border-white/10 rounded-xl shadow-xl px-1.5 py-0.5 space-x-0.5 z-20`}
    >
      <div className="relative">
        <button
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition"
          title="Add Reaction"
        >
          <Smile className="w-3.5 h-3.5" />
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
        <Reply className="w-3.5 h-3.5" />
      </button>

      <button
        onClick={() => onPin(message.id)}
        className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-white/10 rounded-md transition"
        title="Pin Message"
      >
        <Pin className="w-3.5 h-3.5" />
      </button>

      {isAuthor && (
        <button
          onClick={() => setIsEditing(true)}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition"
          title="Edit Message"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
      )}

      {(isAuthor || user?.isAdmin) && (
        <button
          onClick={() => onDelete(message.id)}
          className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-white/10 rounded-md transition"
          title="Delete Message"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );

  // WhatsApp Bubble Layout (inside Discord dark theme)
  if (variant === 'whatsapp') {
    return (
      <div className={`group relative flex px-4 py-1 ${isAuthor ? 'justify-end' : 'justify-start'}`}>
        {!isAuthor && (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-8 h-8 rounded-full bg-[#181F38] object-cover ring-1 ring-white/10 mr-2 mt-1 flex-shrink-0"
          />
        )}

        <div className={`relative max-w-[75%] md:max-w-[65%] ${isAuthor ? 'items-end' : 'items-start'} flex flex-col`}>
          {renderHoverActions(isAuthor)}

          <div
            className={`px-3.5 py-2 shadow-lg transition ${
              isAuthor
                ? 'bg-gradient-to-br from-purple-600/95 to-indigo-600/95 text-white rounded-2xl rounded-tr-sm border border-purple-400/20 shadow-purple-900/20'
                : 'bg-[#151C30] text-gray-100 rounded-2xl rounded-tl-sm border border-white/10'
            }`}
          >
            {/* Sender Name for incoming messages */}
            {!isAuthor && (
              <div className="text-[11px] font-bold text-purple-300 mb-0.5">{displayName}</div>
            )}

            {/* Reply Quote */}
            {message.replyTo && (
              <div className="text-xs mb-1.5 px-2.5 py-1.5 rounded-lg bg-black/25 border-l-2 border-purple-300">
                <div className="font-bold text-[11px] text-purple-200">
                  {message.replyTo.sender.profile?.displayName || message.replyTo.sender.username}
                </div>
                <div className="text-[11px] text-gray-300 truncate">{message.replyTo.content}</div>
              </div>
            )}

            {/* Message Text or Inline Edit */}
            {isEditing ? (
              <div className="mt-1 space-y-2 min-w-[220px]">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-[#0E1322] border border-purple-400/50 rounded-lg p-2 text-xs text-white focus:outline-none"
                  rows={2}
                />
                <div className="flex items-center space-x-2 text-xs">
                  <button
                    onClick={handleSaveEdit}
                    className="bg-purple-500 hover:bg-purple-400 text-white px-2.5 py-1 rounded-md flex items-center space-x-1"
                  >
                    <Check className="w-3 h-3" /> <span>Save</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-white/10 hover:bg-white/15 text-gray-200 px-2.5 py-1 rounded-md flex items-center space-x-1"
                  >
                    <X className="w-3 h-3" /> <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-sm break-words whitespace-pre-wrap leading-relaxed">
                {message.content}
              </div>
            )}

            {renderAttachments()}

            {/* WhatsApp-style bottom-right timestamp + double checkmarks */}
            <div className="flex items-center justify-end space-x-1.5 mt-1 text-[10px]">
              {message.isPinned && (
                <span className="text-amber-300 flex items-center mr-1">
                  <Pin className="w-2.5 h-2.5 mr-0.5 rotate-45" /> Pinned
                </span>
              )}
              {message.isEdited && (
                <span className={isAuthor ? 'text-purple-200/80' : 'text-gray-400'}>edited</span>
              )}
              <span className={isAuthor ? 'text-purple-100/80' : 'text-gray-400'}>
                {formatTime(message.createdAt)}
              </span>
              {isAuthor && (
                <span title={isReadByRecipient ? 'Read' : 'Delivered'}>
                  <CheckCheck
                    className={`w-3.5 h-3.5 ${isReadByRecipient ? 'text-cyan-300' : 'text-white/60'}`}
                  />
                </span>
              )}
            </div>
          </div>

          {renderReactions(isAuthor)}
        </div>
      </div>
    );
  }

  // Discord Channel Row Layout
  return (
    <div className="group relative flex space-x-3.5 px-4 py-2 hover:bg-white/[0.02] transition rounded-lg">
      <div className="flex-shrink-0 pt-0.5">
        <img
          src={avatarUrl}
          alt={displayName}
          className="w-10 h-10 rounded-full bg-[#181F38] object-cover ring-1 ring-white/10"
        />
      </div>

      <div className="flex-1 min-w-0">
        {message.replyTo && (
          <div className="flex items-center space-x-1.5 text-xs text-gray-400 mb-1 pl-2 border-l-2 border-purple-500/40">
            <span className="font-semibold text-purple-300">
              @{message.replyTo.sender.profile?.displayName || message.replyTo.sender.username}:
            </span>
            <span className="truncate italic">{message.replyTo.content}</span>
          </div>
        )}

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

        {renderAttachments()}
        {renderReactions(false)}
      </div>

      {renderHoverActions(true)}
    </div>
  );
};
