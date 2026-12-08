# LINKORA: Database Design & Schema Specification

**Engine:** PostgreSQL (Production / Docker) & SQLite (Local Zero-Config Development)  
**ORM:** Prisma ORM  
**Models:** 34 Normalized Entities

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o| UserProfile : "has"
    User ||--o{ Session : "holds"
    User ||--o{ ServerMember : "joins"
    User ||--o{ Message : "authors"
    User ||--o{ MessageReaction : "adds"
    User ||--o| UserRewardBalance : "owns"
    User ||--o{ RewardTransaction : "records"
    User ||--o{ Status : "posts"
    User ||--o{ Friendship : "participates"
    User ||--o{ Notification : "receives"
    Server ||--o{ ChannelCategory : "organizes"
    Server ||--o{ Channel : "contains"
    Server ||--o{ ServerMember : "includes"
    Server ||--o{ ServerRole : "defines"
    Channel ||--o{ Message : "contains"
    Channel ||--o{ VoiceSession : "hosts"
    Conversation ||--o{ ConversationMember : "includes"
    Conversation ||--o{ Message : "contains"
    Message ||--o{ MessageAttachment : "attaches"
    Message ||--o{ MessageReaction : "receives"
    Message ||--o{ MessageReceipt : "tracks"
    Status ||--o{ StatusView : "records"
    Status ||--o{ StatusReaction : "receives"
    CoupleLink ||--o{ CoupleSharedReward : "unlocks"
    Challenge ||--o{ ChallengeParticipant : "tracks"
```

---

## 2. Core Model Catalog

| Model | Description | Primary Key & Indexes |
|---|---|---|
| `User` | Core authentication identity | `id` (UUID), `email` (unique), `username` (unique) |
| `UserProfile` | Avatar, banner, presence, audio settings | `id`, `userId` (unique foreign key) |
| `Session` | Rotating refresh tokens | `id`, `refreshToken` (unique), `userId` |
| `Friendship` | Social connections & requests | `id`, unique(`senderId`, `receiverId`) |
| `Server` | Communities | `id`, `inviteCode` (unique), `ownerId` |
| `ServerMember` | Server membership & roles | `id`, unique(`serverId`, `userId`) |
| `ServerRole` | Role definitions & permission bitmasks | `id`, `serverId` |
| `ChannelCategory`| Categorization for server channels | `id`, `serverId` |
| `Channel` | Text & WebRTC voice channels | `id`, `serverId`, `categoryId` |
| `ChannelPermission`| Role and user channel overrides | `id`, `channelId`, `roleId` |
| `Conversation` | 1-on-1 and Group Direct Messages | `id`, `type` |
| `ConversationMember`| Conversation participant list | `id`, unique(`conversationId`, `userId`) |
| `Message` | Messages with edit & pin state | `id`, `channelId`, `conversationId`, `senderId` |
| `MessageAttachment`| Uploaded images, videos, documents | `id`, `messageId` |
| `MessageReaction` | Emoji reactions on messages | `id`, unique(`messageId`, `userId`, `emoji`) |
| `MessageReceipt` | Read & delivery tracking | `id`, unique(`messageId`, `userId`) |
| `Status` | WhatsApp-like 24-hour stories | `id`, `userId`, `expiresAt` |
| `StatusView` | Read receipts on stories | `id`, unique(`statusId`, `viewerId`) |
| `StatusReaction` | Reactions on stories | `id`, unique(`statusId`, `userId`) |
| `VoiceSession` | WebRTC voice connection logs | `id`, `channelId`, `userId` |
| `Notification` | In-app alerts and notifications | `id`, `userId`, `createdAt` |
| `RewardRule` | Anti-abuse caps & point parameters | `id`, `activityType` (unique) |
| `RewardTransaction`| Financial-grade immutable ledger | `id`, `idempotencyKey` (unique), `userId` |
| `UserRewardBalance`| Aggregate points, level, XP, streak | `id`, `userId` (unique) |
| `EngagementEvent`| Raw audited engagement activity | `id`, `userId`, `createdAt` |
| `Achievement` | Badges and unlock criteria | `id`, `code` (unique) |
| `UserAchievement`| User unlocked badges | `id`, unique(`userId`, `achievementId`) |
| `DailyStreak` | Daily engagement check-in records | `id`, unique(`userId`, `date`) |
| `Challenge` | Daily & weekly quests | `id`, `activityType`, `endDate` |
| `ChallengeParticipant`| Quest progression | `id`, unique(`challengeId`, `userId`) |
| `CoupleLink` | Mutual partner link & shared status | `id`, `user1Id`, `user2Id`, `status` |
| `CoupleSharedReward`| Shared couple milestone unlocks | `id`, `coupleLinkId` |
| `Report` | Moderation flags for abuse/spam | `id`, `reporterId`, `reportedUserId` |
| `AuditLog` | Administrative action trail | `id`, `actorId`, `createdAt` |

---

## 3. Financial-Style Ledger Integrity
The `RewardTransaction` table functions as an append-only accounting ledger. Points balances in `UserRewardBalance` are never modified without a corresponding `RewardTransaction` record with a distinct `idempotencyKey`. Both operations are committed within Prisma `$transaction` blocks to ensure complete ACID compliance.
