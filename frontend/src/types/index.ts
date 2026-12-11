export interface User {
  id: string;
  email: string;
  username: string;
  inviteCode?: string;
  isAdmin: boolean;
  isSuspended: boolean;
  profile?: UserProfile;
  rewardBalance?: UserRewardBalance;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  customStatus?: string;
  presence: 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE';
  theme: 'DARK' | 'LIGHT';
  micMuted: boolean;
  soundMuted: boolean;
}

export interface UserRewardBalance {
  currentBalance: number;
  totalEarned: number;
  totalSpent: number;
  level: number;
  xp: number;
  currentStreak: number;
  highestStreak: number;
  lastActiveDate?: string;
}

export interface Server {
  id: string;
  name: string;
  description?: string;
  iconUrl?: string;
  bannerUrl?: string;
  ownerId: string;
  isPublic: boolean;
  inviteCode: string;
  categories?: ChannelCategory[];
  channels?: Channel[];
  members?: ServerMember[];
  myRole?: 'OWNER' | 'ADMIN' | 'MODERATOR' | 'MEMBER';
  memberCount?: number;
}

export interface ServerMember {
  id: string;
  serverId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'MODERATOR' | 'MEMBER';
  nickname?: string;
  user: User;
}

export interface ChannelCategory {
  id: string;
  serverId: string;
  name: string;
  position: number;
  channels: Channel[];
}

export interface Channel {
  id: string;
  serverId: string;
  categoryId?: string;
  name: string;
  topic?: string;
  type: 'TEXT' | 'VOICE' | 'ANNOUNCEMENT';
  isPrivate: boolean;
  position: number;
}

export interface Conversation {
  id: string;
  type: 'DIRECT' | 'GROUP';
  displayName: string;
  avatarUrl?: string;
  otherMembers: {
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    presence: 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE';
  }[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: string;
}

export interface MessageReceipt {
  id: string;
  messageId: string;
  userId: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  readAt?: string;
}

export interface Message {
  id: string;
  channelId?: string;
  conversationId?: string;
  senderId: string;
  sender: User;
  content: string;
  isEdited: boolean;
  isPinned: boolean;
  replyToId?: string;
  replyTo?: Message;
  attachments: MessageAttachment[];
  reactions: MessageReaction[];
  receipts?: MessageReceipt[];
  createdAt: string;
}

export interface MessageAttachment {
  id: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  user?: { id: string; username: string };
}

export interface StatusItem {
  id: string;
  userId: string;
  mediaUrl?: string;
  mediaType: 'TEXT' | 'IMAGE' | 'VIDEO';
  caption?: string;
  textBackground?: string;
  expiresAt: string;
  createdAt: string;
  hasViewed?: boolean;
  views?: { viewerId: string; viewer: { username: string } }[];
  reactions?: { userId: string; emoji: string }[];
}

export interface StatusFeedUser {
  user: User;
  isSelf: boolean;
  allViewed: boolean;
  statuses: StatusItem[];
}

export interface RewardTransaction {
  id: string;
  userId: string;
  amount: number;
  balanceAfter: number;
  type: string;
  description: string;
  createdAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  activityType: string;
  targetCount: number;
  rewardPoints: number;
  durationType: 'DAILY' | 'WEEKLY';
  userProgress?: number;
  isCompleted?: boolean;
}

export interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  pointsValue: number;
  category: string;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  points: number;
  level: number;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  category: 'GIRLS' | 'MENS' | 'UNISEX';
  subCategory: string;
  pointsCost: number;
  icon: string;
  badge?: string | null;
  stock: number;
  isActive: boolean;
}

export interface RewardRedemption {
  id: string;
  userId: string;
  itemId: string;
  pointsSpent: number;
  redemptionCode: string;
  status: string;
  shippingNote?: string | null;
  createdAt: string;
  item: RewardItem;
}

export interface CoupleProfile {
  id: string;
  status: 'PENDING' | 'ACTIVE' | 'UNLINKED';
  coupleName: string;
  anniversaryDate?: string;
  combinedPoints: number;
  coupleStreak: number;
  lastInteractionDate?: string;
  partner: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    presence: 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE';
  };
  isSender: boolean;
  sharedRewards: {
    id: string;
    milestoneName: string;
    pointsAwarded: number;
    achievedAt: string;
  }[];
}

export interface FriendItem {
  friendshipId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'BLOCKED';
  isSender: boolean;
  friend: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    customStatus?: string;
    presence: 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE';
    level: number;
    points: number;
  };
  createdAt: string;
}

export interface VoiceParticipant {
  userId: string;
  socketId: string;
  peerId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  isMuted: boolean;
  isDeafened: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isSpeaking?: boolean;
}
