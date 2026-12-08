 <div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,40:4C1D95,75:7C3AED,100:06B6D4&height=230&section=header&text=LINKORA&fontSize=75&fontColor=FFFFFF&fontAlignY=38&desc=CONNECT%20MORE.%20EARN%20TOGETHER.&descSize=19&descAlignY=60&animation=fadeIn" width="100%" alt="LINKORA animated header"/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=25&duration=2500&pause=1000&color=A78BFA&center=true&vCenter=true&width=750&lines=Welcome+to+LINKORA;Connect+More.;Earn+Together.;Where+Conversations+Become+Rewards.;Build+Communities.+Earn+Rewards." alt="LINKORA typing animation"/>

<br/>

**A Next-Generation Social Communication & Reward Platform**

<br/>

<a href="https://github.com/abhijeetnayak344/LINKORA">
<img src="https://img.shields.io/badge/PROJECT-LINKORA-7C3AED?style=for-the-badge&logo=github&logoColor=white"/>
</a>
<img src="https://img.shields.io/badge/REAL--TIME-COMMUNICATION-06B6D4?style=for-the-badge"/>
<img src="https://img.shields.io/badge/TALK--TO--EARN-POWERED-A78BFA?style=for-the-badge"/>
<img src="https://img.shields.io/badge/DOCKER-SUPPORTED-2496ED?style=for-the-badge&logo=docker&logoColor=white"/>

<br/><br/>

[Features](#-key-features) • [Technology](#-technology-stack) • [Installation](#-getting-started) • [Docker](#-docker-deployment) • [Documentation](#-documentation)

</div>

---

## 🌌 About LINKORA

**LINKORA** is a modern, high-performance, real-time social communication and community platform that combines Discord-inspired community management, WhatsApp-style 24-hour status stories, peer-to-peer WebRTC voice/video calling, and a unique gamified Talk-to-Earn reward system.

The platform allows users to create accounts, connect with friends, build communities, communicate in real time, share moments, and earn rewards through meaningful interactions.

LINKORA transforms everyday conversations into engaging and rewarding digital experiences.

---

## ✨ Key Features

### 💬 1. Discord-Inspired Communication Interface

- Four-area desktop layout.
- Server navigation and community management.
- Direct messages and friend connections.
- Text channels and voice rooms.
- Collapsible channel categories.
- Online and offline member presence.
- User roles: Owner, Admin, Moderator, and Member.
- Full-text message search.
- Pinned messages and emoji reactions.
- File uploads and message replies.

### 📱 2. WhatsApp-Inspired 24-Hour Status Stories

- Disappearing 24-hour stories.
- Custom gradient backgrounds and text captions.
- Real-time read receipts.
- Story view counters.
- Quick emoji reactions.
- Direct story replies.
- Animated story progress indicators.

### 🎙️ 3. WebRTC Voice & Video Communication

- Peer-to-peer audio and video communication.
- Active speaker detection.
- Camera video feeds.
- Screen sharing.
- Microphone mute and deafen controls.
- Disconnect functionality.
- Floating voice connection interface.

### 💎 4. LINKORA Talk-to-Earn Reward Engine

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
- Protection against duplicate reward allocation.

**Daily Streak Engine**
- Daily activity tracking.
- Consecutive engagement streaks.
- Streak-based reward multipliers.

**Quests & Challenges**
- Daily and weekly engagement challenges.
- Progress tracking.
- Reward milestones.

**Vanguard Leveling**
- XP progression.
- Unlockable achievement badges.
- Level-up notifications.

**Global Leaderboards**
- Top 10 community contributors.
- User rankings and XP comparison.

### 💜 5. Couple Mode

- Relationship linking through mutual consent.
- Shared relationship anniversaries.
- Couple streak multipliers.
- Combined points milestones.
- Shared achievements.

**Privacy Protection:** Personal points remain separate, and private direct messages are never exposed to linked partners.

### 🛡️ 6. Administration & Governance

- Platform analytics.
- User, server, and message statistics.
- Points transaction monitoring.
- User suspension and restoration.
- Moderation report management.
- Reward rules and daily cap configuration.
- Audit logs and transaction inspection.

### 🎨 7. Premium UI & Animations

- Smooth page transitions.
- Animated navigation and hover effects.
- Message entrance animations.
- Typing indicators.
- Animated story rings.
- Reward counters and XP progress bars.
- Achievement celebrations.
- Pulsing active speaker indicators.
- Interactive login and registration screens.

---

## 🛠️ Technology Stack

<div align="center">

### Frontend Technologies

<img src="https://skillicons.dev/icons?i=react,vite,js,html,css,tailwind&theme=dark" alt="Frontend technologies"/>

### Backend & Database

<img src="https://skillicons.dev/icons?i=nodejs,express,postgres,sqlite,redis,prisma&theme=dark" alt="Backend technologies"/>

### Tools & Deployment

<img src="https://skillicons.dev/icons?i=docker,git,github,vercel,aws&theme=dark" alt="Development tools"/>

</div>

| Component | Technology |
|---|---|
| Frontend | React |
| Build Tool | Vite |
| Backend | Node.js |
| Database | SQLite / PostgreSQL |
| ORM | Prisma |
| Real-Time Communication | Socket.IO |
| Voice & Video | WebRTC |
| Caching & Scaling | Redis |
| Styling | CSS / Tailwind CSS |
| Animations | Framer Motion |
| Icons | Lucide React |
| Containerization | Docker |
| Deployment | Vercel, Render, Railway |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A["LINKORA Users"] --> B["React Frontend"]
    B --> C["Node.js Backend"]
    B <--> D["Socket.IO"]
    B <--> E["WebRTC"]
    C --> F["Authentication"]
    C --> G["Messaging Service"]
    C --> H["Reward Engine"]
    C --> I["Community Service"]
    C --> J["Admin Service"]
    F --> K[("PostgreSQL / SQLite")]
    G --> K
    H --> K
    I --> K
    J --> K
    C <--> L[("Redis")]
```

---

## 📁 Project Structure

```text
LINKORA/
│
├── frontend/
│   ├── public/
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

*The structure above represents the documented organization. Actual filenames may vary.*

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18 or higher.
- npm.
- Git.
- Docker (optional).

### 1. Clone the Repository

```bash
git clone https://github.com/abhijeetnayak344/LINKORA.git

cd LINKORA
```

### 2. Install Dependencies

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

### 3. Configure the Database

Navigate to the backend directory:

```bash
cd ../backend
```

Generate the Prisma client:

```bash
npx prisma generate
```

Push the database schema:

```bash
npx prisma db push
```

Seed initial data:

```bash
npm run prisma:seed
```

This initializes the database and creates demo users, default servers, channels, reward rules, and challenges.

### 4. Run Automated Tests

```bash
npm test
```

The project reports 45 automated integration and end-to-end tests covering:

- Authentication.
- Rewards and anti-abuse protection.
- Servers and messaging.
- Multi-user interactions.
- Security access boundaries.

<div align="center">

<img src="https://img.shields.io/badge/Reported_Tests-45-7C3AED?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Reported_Passed-45-22C55E?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Reported_Failed-0-06B6D4?style=for-the-badge"/>

</div>

### 5. Build the Frontend

```bash
cd ../frontend

npm run build
```

### 6. Build and Start the Backend

```bash
cd ../backend

npm run build

npm start
```

Open the application:

**http://localhost:5000**

---

## 🔑 Demo Accounts

| Account | Email | Password | Role |
|---|---|---|---|
| Admin | `admin@linkora.io` | `password123` | Platform Administrator |
| Alex | `alex@linkora.io` | `password123` | Server Moderator |
| Maya | `maya@linkora.io` | `password123` | Couple Mode Partner |

### Public Registration

LINKORA supports public registration, allowing users to create independent accounts using:

- Email address.
- Password.
- Unique username.

> **Security:** Demo credentials are intended for local testing only. Change or disable them before production deployment.

---

## 🐳 Docker Deployment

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

Configure all required environment variables.

### 2. Build and Start Containers

```bash
docker compose up --build -d
```

### 3. Access Services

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

This stops containers while preserving persistent database data.

---

## 🌐 Cloud & Vercel Deployment

LINKORA supports separate frontend and backend deployment.

### Frontend – Vercel

The React frontend is optimized for Single Page Application hosting.

Features include:

- Client-side routing.
- Custom rewrite configuration.
- Security headers.
- Environment-based API configuration.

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

The backend requires persistent hosting to support WebSocket connections and real-time communication.

### Media Storage

The `StorageService` supports local storage and S3-compatible cloud object storage.

- AWS S3.
- Cloudflare R2.
- MinIO.

For detailed instructions, refer to the [Deployment Guide](docs/deployment-guide.md).

---

## 🔐 Security Features

- User authentication and authorization.
- Role-based access control.
- Private messaging access boundaries.
- Anti-spam and duplicate message detection.
- Daily reward earning limits.
- Idempotent reward transactions.
- Moderation and audit logs.
- Secure environment variable management.
- Protected database and API access.

---

## 🧪 Testing

| Module | Testing Focus |
|---|---|
| Authentication | Registration and login |
| Rewards | Points allocation |
| Anti-Abuse | Spam and duplicate detection |
| Servers | Community management |
| Messaging | Real-time communication |
| Multi-User E2E | Alice and Bob interactions |
| Security | Access control boundaries |

