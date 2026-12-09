import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../../types';
import { api } from '../../services/api';
import { Send, Paperclip, Smile, X, Image as ImageIcon, Mic, Square } from 'lucide-react';

interface Props {
  placeholder?: string;
  replyingTo: Message | null;
  onCancelReply: () => void;
  onSendMessage: (content: string, attachments?: any[]) => Promise<void>;
  onStartTyping: () => void;
  onStopTyping: () => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '🚀', '✨', '😂', '🎉', '💜', '👏', '🥳', '🙌', '💯'];

export const MessageComposer: React.FC<Props> = ({
  placeholder = 'Message #general...',
  replyingTo,
  onCancelReply,
  onSendMessage,
  onStartTyping,
  onStopTyping,
}) => {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);

    onStartTyping();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onStopTyping();
    }, 2000);
  };

  const handleSend = async () => {
    if (!content.trim() && attachments.length === 0) return;

    const messageContent = content;
    const currentAttachments = [...attachments];

    setContent('');
    setAttachments([]);
    onStopTyping();

    await onSendMessage(messageContent, currentAttachments);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res: any = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAttachments((prev) => [...prev, res.data]);
    } catch (err: any) {
      alert(`Upload failed: ${err.message || 'File upload error'}`);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        setIsRecording(false);
        setRecordingSeconds(0);

        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (blob.size === 0) return;

        setIsUploading(true);
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('file', file);

        try {
          const res: any = await api.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          await onSendMessage('🎤 Voice message', [res.data]);
        } catch (err: any) {
          alert(`Voice upload failed: ${err.message || 'Error uploading voice note'}`);
        } finally {
          setIsUploading(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      alert('Microphone permission is required to record voice messages.');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const cancelVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = () => {
        mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  return (
    <div className="p-4 bg-[#0B0E17] border-t border-white/5">
      {/* Replying Banner */}
      {replyingTo && (
        <div className="flex items-center justify-between bg-[#151C30] border border-purple-500/30 rounded-t-xl px-3 py-1.5 text-xs text-gray-300">
          <div className="flex items-center space-x-1.5 truncate">
            <span className="text-purple-400 font-semibold">
              Replying to @{replyingTo.sender.profile?.displayName || replyingTo.sender.username}:
            </span>
            <span className="truncate italic text-gray-400">{replyingTo.content}</span>
          </div>
          <button onClick={onCancelReply} className="text-gray-400 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2 bg-[#151C30] border-t border-x border-white/10 rounded-t-xl">
          {attachments.map((att, idx) => (
            <div key={idx} className="relative flex items-center space-x-2 bg-[#1E2640] px-2.5 py-1.5 rounded-lg border border-white/10">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-white truncate max-w-[150px]">{att.fileName}</span>
              <button
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                className="text-gray-400 hover:text-rose-400 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Box */}
      <div className={`relative flex items-center bg-[#151C30] border border-white/10 rounded-2xl p-2 transition focus-within:border-purple-500/60 focus-within:ring-1 focus-within:ring-purple-500/30 ${replyingTo || attachments.length > 0 ? 'rounded-t-none' : ''}`}>
        {isRecording ? (
          <div className="flex-1 flex items-center justify-between px-3 py-1">
            <div className="flex items-center space-x-2.5 text-rose-400 text-xs font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>Recording Voice Note... {Math.floor(recordingSeconds / 60)}:{String(recordingSeconds % 60).padStart(2, '0')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={cancelVoiceRecording}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={stopVoiceRecording}
                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1"
              >
                <Square className="w-3 h-3 fill-white" />
                <span>Send Voice</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Attachment Upload Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="p-2 text-gray-400 hover:text-purple-400 transition rounded-xl hover:bg-white/5"
              title="Attach file, image, or video"
            >
              <Paperclip className={`w-5 h-5 ${isUploading ? 'animate-spin' : ''}`} />
            </button>

            {/* Textarea */}
            <textarea
              value={content}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={1}
              className="flex-1 bg-transparent border-none text-sm text-white placeholder-gray-500 focus:outline-none resize-none px-2 max-h-32 min-h-[24px]"
            />

            {/* Emoji Selector Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-2 text-gray-400 hover:text-amber-400 transition rounded-xl hover:bg-white/5"
                title="Insert Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>

              {showEmojiPicker && (
                <div className="absolute right-0 bottom-12 bg-[#181F38] border border-white/10 rounded-2xl p-3 shadow-2xl grid grid-cols-6 gap-2 z-50 w-64">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        setContent((prev) => prev + emoji);
                        setShowEmojiPicker(false);
                      }}
                      className="hover:scale-125 transition text-xl p-1 text-center"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mic Voice Note Button (shown when input is empty) or Send Button */}
            {!content.trim() && attachments.length === 0 ? (
              <button
                type="button"
                onClick={startVoiceRecording}
                disabled={isUploading}
                className="p-2 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white transition"
                title="Record Voice Message"
              >
                <Mic className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                className="p-2 rounded-xl transition bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30 hover:scale-105"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
