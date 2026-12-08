# LINKORA: System Architecture

**Brand:** LINKORA  
**Tagline:** Connect More. Earn Together.  
**Architecture Style:** Modular Monolith with Event-Driven Real-Time Gateway

---

## 1. High-Level Architecture

LINKORA is engineered as a high-performance modular monolith designed for horizontal scale, low latency, and ACID-compliant financial consistency in its reward ledger.

```
                      +------------------------------------------+
                      |            LINKORA Desktop / Web        |
                      |   React 18 + Vite + Tailwind + Zustand   |
                      |   WebRTC Media API + Socket.IO Client    |
                      +--------------------+---------------------+
                                           |
                         HTTPS REST / WSS  |   P2P WebRTC Mesh
                                           v
                      +------------------------------------------+
                      |         LINKORA Gateway Server           |
                      |      Node.js + Express + Socket.IO       |
                      +----+--------------------------------+----+
                           |                                |
        +------------------+------------------+             |
        |                  |                  |             v
+-------v-------+  +-------v-------+  +-------v-------+ +-------v-------+
| Auth & User   |  | Chat & Status |  | Reward Engine | | WebRTC Signal |
| Modules       |  | Modules       |  | & Anti-Abuse  | | Gateway       |
+-------+-------+  +-------+-------+  +-------+-------+ +---------------+
        |                  |                  |
        +------------------+------------------+
                           |
                           v
              +--------------------------+
              |   Prisma ORM Layer       |
              |   PostgreSQL / SQLite    |
              |   34 Normalized Models   |
              +--------------------------+
```

---

## 2. Core Subsystems

### 2.1 Four-Area Desktop Layout
1. **Area 1: Server Navigation**: Vertical persistent rail hosting Home (DMs), Friend List, 24h Status Stories, Reward Dashboard, Couple Mode, Admin Panel, and joined Servers.
2. **Area 2: Channel Sidebar / Conversation List**: Displays Server settings, categories, text channels, voice channels, and private channels; or direct message threads. Features the bottom user presence & audio control dock.
3. **Area 3: Main Dynamic Content**: Real-time message feed, full-text search, message composer, voice room mesh grid, or dedicated reward/couple dashboards.
4. **Area 4: Member Sidebar**: Online and offline member presence, role badges, and direct message shortcuts.

### 2.2 LINKORA Reward Engine & Anti-Abuse Pipeline
The reward engine runs on an isolated ledger design ensuring no point is minted without auditability:
1. **Rate Velocity Gatekeeper**: In-memory token bucket enforcing message frequency limits.
2. **Duplicate Detection Filter**: MD5 digest memory window identifying copy-paste spam and repeated text.
3. **Daily Earning Cap Enforcer**: Aggregates daily transaction volume per activity type.
4. **ACID Ledger Transaction**: Executes points minting and balance updates in isolated database transactions with idempotent keys.
5. **Quest & Achievement Pipeline**: Automatically checks challenge thresholds and unlocks achievement badges.

### 2.3 WebRTC Mesh Voice & Video Architecture
- Low-latency peer-to-peer audio/video streaming using standard WebRTC APIs.
- Signaling orchestrated via Socket.IO events (`voice:join`, `voice:signal`, `voice:speaking`, `voice:state`).
- Active speaker detection using Web Audio API frequency analysis for real-time visual feedback.
- STUN server redundancy for NAT traversal across varied network topographies.

### 2.4 Couple Mode Architecture
- Dual-consent pairing protocol requiring explicit agreement from both parties.
- Shared relationship metadata with combined points and joint streak multipliers.
- Total cryptographic and database isolation between partners' private direct messages.
