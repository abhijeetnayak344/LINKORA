# LINKORA: Security Architecture & Threat Mitigation

---

## 1. Authentication & Session Management
- **Password Protection**: Passwords hashed with bcrypt using an adaptive cost factor (salt rounds = 10).
- **JWT Architecture**:
  - Access Token: Short-lived (15 minutes), containing non-sensitive identity metadata (`userId`, `username`, `isAdmin`).
  - Refresh Token: Long-lived (7 days), stored in database `Session` records and issued in HTTP-Only, SameSite cookies.
  - Refresh Token Rotation: Every refresh rotation issues a new refresh token and deletes the prior session token to thwart replay attacks.
  - Unique JTI Nonces: Every JWT carries a UUID `jti` to prevent collision and replay.

---

## 2. Authorization & RBAC
- **Server Roles**: Owner, Administrator, Moderator, Member.
- **Channel Permissions**: Bitmask and boolean permission evaluations for channel visibility, message dispatch, and voice room connections.
- **Administrative Endpoints**: Strictly gated behind `authenticate` and `requireAdmin` middleware.

---

## 3. Reward Engine Anti-Abuse & Integrity Controls
Frontend calculations are NEVER trusted:
- **Rate Velocity Limiting**: Maximum 6 rewarded messages per 60 seconds per user.
- **Duplicate & Spam Hash Detection**: In-memory MD5 digest sliding window identifies repeated phrases and identical message attempts.
- **Content Substance Check**: Minimum length threshold prevents low-effort character spam.
- **Daily Caps**: Enforces hard ceiling on daily reward minting per activity category.
- **Idempotent ACID Ledger Transactions**: All reward allocations are recorded in `RewardTransaction` with unique keys within database transactions.

---

## 4. Network, Transport & Header Security
- **Helmet**: Disables MIME sniffing, cross-site leaks, and enforces secure transport policies.
- **CORS**: Origin strictly restricted to whitelist matching client URL.
- **Rate Limiting**: Express rate limiting across `/api` routes (1000 requests per 15-minute window).
- **File Upload Protection**: Multer storage limits file sizes to 25MB and enforces strict MIME type white-listing (images, audio, video, documents).
- **Couple Mode Privacy**: Personal points remain separate; direct message channels are strictly isolated with independent database memberships.
