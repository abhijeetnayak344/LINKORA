 <div align="center">

<img src="frontend/public/linkora-logo.svg" width="140"/>

# LINKORA

### Connect More. Earn Together.

<img src="https://readme-typing-svg.demolab.com?font=Orbitron&weight=700&size=25&pause=1000&color=8B5CF6&center=true&vCenter=true&width=650&lines=Welcome+to+LINKORA;Connect+More.;Earn+Together.;Where+Conversations+Become+Rewards." alt="Animated LINKORA tagline"/>

**A Next-Generation Social Communication & Reward Platform**

<img src="https://img.shields.io/badge/Platform-Social_Communication-8B5CF6?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Real--Time-Enabled-22C55E?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Talk--to--Earn-Powered-F59E0B?style=for-the-badge"/>

</div>

---

## 🌌 About LINKORA

LINKORA is a modern, high-performance, real-time social communication and community platform combining Discord-inspired community management, WhatsApp-style 24-hour status stories, peer-to-peer WebRTC voice/video calling, and a unique gamified Talk-to-Earn reward system.

The platform allows users to create accounts, connect with friends, build communities, communicate in real time, share moments, and earn rewards through meaningful interactions.

**LINKORA transforms everyday conversations into engaging and rewarding digital experiences.**

---

## 🛠️ Technology Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=react,vite,nodejs,js,html,css,tailwind,postgres,sqlite,redis,docker,prisma,git,github&theme=dark" alt="Technology Stack"/>

</div>

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js |
| Database | SQLite / PostgreSQL |
| ORM | Prisma |
| Real-Time Communication | Socket.IO |
| Voice & Video | WebRTC |
| Caching & Scaling | Redis |
| Styling | CSS / Tailwind CSS |
| Animations | Framer Motion |
| Containerization | Docker |
| Deployment | Vercel, Render, Railway |

---

# ✨ Key Features

## 1. Discord-Inspired Four-Area Interface

- **Server Navigation:** Home, Direct Messages, Friends, Status Stories, Rewards, Couple Mode, Admin Panel, and community servers.
- **Channel Sidebar:** Server dropdowns, invitation codes, collapsible categories, text channels, and voice rooms.
- **Main Content Area:** Real-time messaging, full-text search, pinned messages, file uploads, replies, and emoji reactions.
- **Member Sidebar:** Online/offline presence, user roles, and quick direct messaging.

## 2. WhatsApp-Inspired 24-Hour Status Stories

- Disappearing 24-hour stories.
- Custom gradient backgrounds and text captions.
- Real-time read receipts and view counters.
- Emoji reactions.
- Direct story replies.
- Animated story rings and progress indicators.

## 3. WebRTC Voice & Video Communication

- Peer-to-peer audio and video communication.
- Active speaker detection.
- Camera video feeds.
- Screen sharing.
- Microphone mute and deafen controls.
- Disconnect functionality.
- Floating voice connection interface.

## 4. LINKORA Talk-to-Earn Reward Engine

A gamified engagement system designed to reward meaningful social interactions.

**Anti-Abuse Protection**
- Duplicate message detection.
- Spam velocity rate limiting.
- Daily earning limits.
- Reward eligibility verification.

**ACID Points Ledger**
- Immutable `RewardTransaction` records.
- Unique idempotency keys.
- Reliable reward transaction processing.

**Daily Streak Engine**
- Daily activity tracking.
- Consecutive engagement streaks.
- Streak-based reward multipliers.

**Quests & Challenges**
- Daily and weekly challenges.
- Progress tracking.
- Reward milestones.

**Vanguard Leveling**
- XP progression.
- Achievement badges.
- Level-up notifications.

**Global Leaderboards**
- Top 10 community contributors.
- User rankings and XP comparison.

## 5. Couple Mode 💜

- Relationship linking through mutual consent.
- Shared anniversaries.
- Couple streak multipliers.
- Combined points milestones.
- Shared achievements.

**Privacy:** Personal points remain separate, and private direct messages are never exposed to linked partners.

## 6. Administration & Governance

- Platform analytics.
- User, server, and message statistics.
- Points transaction monitoring.
- User suspension and restoration.
- Moderation report management.
- Reward rule configuration.
- Audit logs and transaction inspection.

---

# 🎨 Premium UI & Animations

LINKORA aims to deliver a polished, modern, and interactive experience.

| Area | Animation |
|---|---|
| Global Interface | Smooth page transitions and fade-in effects |
| Sidebar | Sliding navigation and hover effects |
| Messaging | Animated messages and typing indicators |
| Stories | Gradient story rings and smooth transitions |
| Rewards | Animated counters and XP progress bars |
| Achievements | Level-up celebrations and confetti |
| Voice & Video | Pulsing speaker indicators |
| Couple Mode | Animated milestones and subtle effects |
| Authentication | Animated logo and gradient backgrounds |

---

# 🖼️ Application Showcase

<div align="center">

### 💬 Real-Time Messaging

<img src="YOUR_CHAT_GIF_URL" width="90%" alt="LINKORA Chat Animation"/>

### 📱 Social Status Stories

<img src="YOUR_STORIES_GIF_URL" width="90%" alt="LINKORA Stories Animation"/>

### 🎯 Talk-to-Earn Reward Dashboard

<img src="YOUR_REWARDS_GIF_URL" width="90%" alt="LINKORA Rewards Animation"/>

### 🎙️ Voice & Video Communication

<img src="YOUR_VOICE_GIF_URL" width="90%" alt="LINKORA Voice and Video Animation"/>

</div>

> Replace the placeholder GIF URLs with actual screen recordings of your application. Until then, these showcase areas will display broken-image placeholders.

---

# 📁 Project Structure

```text
LINKORA/
│
├── frontend/
│   ├── public/
│   │   └── linkora-logo.svg
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── animations/
│   │   ├── contexts/
│   │   ├── assets/
│   │   └── App.jsx
│   │
│   ├── vercel.json
│   └── package.json
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   │
│   ├── src/
│   ├── package.json
│   └── Dockerfile
│
├── docs/
│   ├── architecture.md
│   ├── database.md
│   ├── api.md
│   ├── security.md
│   ├── deployment-guide.md
│   ├── testing-report.md
│   └── websocket-events.md
│
├── docker-compose.yml
├── .env.example
└── README.md
```

*This represents the documented project organization; actual filenames may vary.*

---

# 🚀 Getting Started

## Prerequisites

- Node.js v18 or higher.
- npm.
- Git.
- Docker (optional).

## 1. Clone the Repository

```bash
git clone <your-repository-url>
cd LINKORA
```

## 2. Install Dependencies

**Backend**

```bash
cd backend
npm install
```

**Frontend**

```bash
cd ../frontend
npm install
```

## 3. Configure the Database

```bash
cd ../backend

npx prisma generate
npx prisma db push
npm run prisma:seed
```

This initializes the database and creates demo users, default servers, channels, reward rules, and challenges.

## 4. Run Automated Tests

```bash
npm test
```

The project reports 45 automated integration and end-to-end tests covering:

- Authentication.
- Rewards and anti-abuse.
- Servers and messaging.
- Multi-user interactions.
- Security access boundaries.

**Reported Results: 45 Passed | 0 Failed**

## 5. Build the Frontend

```bash
cd ../frontend
npm run build
```

## 6. Build and Start the Backend

```bash
cd ../backend
npm run build
npm start
```

Open LINKORA:

**http://localhost:5000**

---

# 🔑 Demo Accounts

| Account | Email | Password | Role |
|---|---|---|---|
| Admin | `admin@linkora.io` | `password123` | Platform Administrator |
| Alex | `alex@linkora.io` | `password123` | Server Moderator |
| Maya | `maya@linkora.io` | `password123` | Couple Mode Partner |

**Public Registration:** Users can independently create accounts using their email address, password, and unique username.

*Demo credentials are intended for local testing only. Change them before production deployment.*

---

# 🐳 Docker Deployment

LINKORA supports containerized deployment using Docker Compose.

### Included Services

- PostgreSQL 16 with persistent storage.
- Redis 7 with append-only persistence.
- Backend container with health checks.
- Frontend service.

### 1. Configure Environment Variables

```bash
cp .env.example .env
```

### 2. Build and Start

```bash
docker compose up --build -d
```

### 3. Service URLs

| Service | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API & WebSockets | http://localhost:5000 |
| PostgreSQL | 127.0.0.1:5432 |
| Redis | 127.0.0.1:6379 |

### 4. Stop Containers

```bash
docker compose down
```

Persistent database data is preserved.

---

# 🌐 Cloud & Vercel Deployment

LINKORA supports separate frontend and backend deployment.

### Frontend – Vercel

- React Single Page Application hosting.
- Client-side routing.
- Custom rewrite configuration.
- Security headers.

Configure:

```env
VITE_API_URL=https://your-backend-domain.com
VITE_SOCKET_URL=https://your-backend-domain.com
```

### Backend – Cloud Hosting

Supported deployment options:

- Render.
- Railway.
- Fly.io.
- AWS ECS.

The backend requires persistent hosting for WebSocket connections and real-time communication.

### Media Storage

The `StorageService` supports:

- Local storage.
- AWS S3.
- Cloudflare R2.
- MinIO.

For detailed instructions, see [Deployment Guide](docs/deployment-guide.md).

---

# 🔐 Security Features

- Authentication and authorization.
- Role-based access control.
- Private messaging access boundaries.
- Duplicate message detection.
- Anti-spam protection.
- Daily reward earning limits.
- Idempotent reward transactions.
- Moderation and audit logs.
- Secure environment variable management.

---

# 🧪 Testing

| Module | Testing Focus |
|---|---|
| Authentication | Registration and login |
| Rewards | Points allocation |
| Anti-Abuse | Spam and duplicate detection |
| Servers | Community management |
| Messaging | Real-time communication |
| Multi-User E2E | Alice and Bob interactions |
| Security | Access control boundaries |

**Reported Test Summary: 45 Passed, 0 Failed.**

See [Testing Report](docs/testing-report.md).

---

# 📚 Technical Documentation

| Document | Description |
|---|---|
| [System Architecture](docs/architecture.md) | Application architecture |
| [Database Schema](docs/database.md) | Database models and relationships |
| [REST API](docs/api.md) | API endpoints |
| [WebSocket Events](docs/websocket-events.md) | Real-time communication |
| [Security Architecture](docs/security.md) | Security implementation |
| [Deployment Guide](docs/deployment-guide.md) | Production deployment |
| [Testing Report](docs/testing-report.md) | Automated testing |

---

# 🎯 Project Objectives

The main objective of LINKORA is to transform traditional online communication into an engaging, interactive, and rewarding social experience.

The platform aims to:

- Simplify private and community-based communication.
- Encourage meaningful social interactions.
- Reward genuine engagement.
- Build stronger digital communities.
- Enable real-time voice and video communication.
- Maintain privacy and prevent reward system abuse.

---

# 🔮 Future Enhancements

- AI-powered community moderation.
- Smart message recommendations.
- Advanced voice and video features.
- Android and iOS applications.
- Advanced community analytics.
- Custom themes and profile customization.
- Reward redemption system.
- Additional gamification features.

---

# 🤝 Contributing

Contributions and suggestions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request.

---

# 📊 GitHub Activity

<div align="center">

<img src="https://github-readme-activity-graph.vercel.app/graph?username=AN-CODERN&theme=tokyo-night&hide_border=true&area=true" width="100%" alt="GitHub Activity Graph"/>

</div>

---

<div align="center">

<img
