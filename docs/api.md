# LINKORA: REST API Documentation

**Base URL:** `/api`  
**Authentication Scheme:** `Authorization: Bearer <accessToken>` or `linkora_refresh_token` in HTTP-only Cookie

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user (+50 pts welcome bonus) | `{ email, username, password, displayName }` |
| `POST` | `/api/auth/login` | Authenticate user | `{ emailOrUsername, password }` |
| `POST` | `/api/auth/refresh` | Rotate access & refresh tokens | `{ refreshToken? }` |
| `POST` | `/api/auth/logout` | Invalidate current session | `{ refreshToken? }` |
| `POST` | `/api/auth/forgot-password` | Request password reset token | `{ email }` |
| `POST` | `/api/auth/reset-password` | Reset password using verified token | `{ token, newPassword }` |
| `GET` | `/api/auth/verify-email` | Verify user email address | Query: `token` |
| `GET` | `/api/auth/me` | Fetch authenticated identity | Headers only |

---

## 2. Servers & Channels

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `POST` | `/api/servers` | Create a new community server | `{ name, description?, isPublic? }` |
| `GET` | `/api/servers` | List servers joined by user | Query: none |
| `GET` | `/api/servers/discover` | Browse public servers directory | Query: none |
| `POST` | `/api/servers/join` | Join server via invite code | `{ inviteCode }` |
| `GET` | `/api/servers/:id` | Fetch full server metadata | Params: `id` |
| `POST` | `/api/channels` | Create channel (text or voice) | `{ serverId, name, type }` |
| `GET` | `/api/channels/:id` | Fetch channel info | Params: `id` |
| `DELETE` | `/api/channels/:id` | Delete channel (admin/owner only) | Params: `id` |

---

## 3. Real-Time Messages & Conversations

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `GET` | `/api/messages/channel/:channelId` | Fetch messages in channel | Query: `limit`, `cursor` |
| `GET` | `/api/messages/conversation/:id` | Fetch messages in DM/Group | Query: `limit`, `cursor` |
| `POST` | `/api/messages` | Send message (awards reward points) | `{ channelId?, conversationId?, content, replyToId?, attachments? }` |
| `PATCH` | `/api/messages/:id` | Edit message content | `{ content }` |
| `DELETE` | `/api/messages/:id` | Delete message | Params: `id` |
| `POST` | `/api/messages/:id/react` | Toggle emoji reaction | `{ emoji }` |
| `POST` | `/api/messages/:id/pin` | Toggle pin status | Params: `id` |
| `GET` | `/api/conversations` | List user DM threads | Query: none |
| `POST` | `/api/conversations/direct` | Get or create 1-on-1 DM | `{ targetUserId }` |

---

## 4. 24h Social Status Stories (`/api/statuses`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `GET` | `/api/statuses/feed` | List active 24h statuses | Query: none |
| `POST` | `/api/statuses` | Create text or media story | `{ caption, textBackground?, mediaUrl? }` |
| `POST` | `/api/statuses/:id/view` | Mark story viewed | Params: `id` |
| `POST` | `/api/statuses/:id/react` | React to status | `{ emoji }` |

---

## 5. Reward Engine & Ledger (`/api/rewards`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `GET` | `/api/rewards/dashboard` | Fetch points, streak, quests, & leaderboard | Headers only |
| `POST` | `/api/rewards/streak/claim` | Check-in daily streak | Headers only |

---

## 6. Couple Mode (`/api/couples`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `GET` | `/api/couples/profile` | Fetch active or pending couple info | Headers only |
| `POST` | `/api/couples/invite` | Send partner invitation | `{ targetUserId, coupleName? }` |
| `POST` | `/api/couples/respond` | Accept or decline invite | `{ coupleLinkId, accept: boolean }` |
| `POST` | `/api/couples/unlink/:id` | Unlink Couple Mode | Params: `id` |

---

## 7. WebRTC & Calls (`/api/calls`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `GET` | `/api/calls/ice-servers` | Fetch STUN/TURN ICE server configuration | Headers only |
| `GET` | `/api/calls/channel/:channelId` | List active voice participants | Params: `channelId` |

---

## 9. Friends & Relationships (`/api/friends`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `GET` | `/api/friends` | List accepted friends | Headers only |
| `GET` | `/api/friends/requests` | List incoming & outgoing friend requests | Headers only |
| `GET` | `/api/friends/search` | Search registered users by username or display name | Query: `q` |
| `POST` | `/api/friends/request` | Send friend request | `{ targetUserId }` |
| `POST` | `/api/friends/respond` | Accept or reject friend request | `{ friendshipId, action: 'accept' \| 'reject' }` |
| `DELETE` | `/api/friends/:friendshipId` | Remove friend or cancel request | Params: `friendshipId` |
| `POST` | `/api/friends/block` | Block target user | `{ targetUserId }` |

---

## 10. Media Uploads (`/api/upload`)

| Method | Endpoint | Description | Payload |
|---|---|---|---|
| `POST` | `/api/upload` | Upload avatar, attachment, or image | `multipart/form-data` with `file` |
| `GET` | `/uploads/:filename` | Serve stored static asset (local disk mode) | URL path |

| Method | Endpoint | Description | Permissions |
|---|---|---|---|
| `GET` | `/api/admin/analytics` | Overall platform stats & points volume | Admin only |
| `GET` | `/api/admin/users` | List all users & suspend status | Admin only |
| `POST` | `/api/admin/users/:id/suspend` | Suspend or unsuspend user | Admin only |
| `GET` | `/api/admin/reports` | List flagged moderation reports | Admin only |
| `POST` | `/api/admin/reports/:id/resolve`| Resolve or dismiss report | Admin only |
| `GET` | `/api/admin/reward-rules` | Inspect reward rules and caps | Admin only |
| `PATCH` | `/api/admin/reward-rules/:id` | Update rule points & daily cap | Admin only |
| `GET` | `/api/admin/transactions` | Inspect recent ledger entries | Admin only |
| `GET` | `/api/admin/audit-logs` | Fetch system audit trails | Admin only |
