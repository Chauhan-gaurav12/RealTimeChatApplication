# 🛡️ smokerX private chat

> **A Modern, Secure, Responsive 1-to-1 Real-Time Chat Application Based on Unique Shareable Links with Ephemeral Media and Auto-Destructing Rooms.**

---

## 🌟 Key Highlights

* **No User Discovery**: Communicate privately without searching for usernames, phone numbers, or email addresses.
* **Unique Shareable Links**: Generate cryptographically unguessable links (e.g. `https://SmokerX.com/join/Ab7Kx92Lm`).
* **Two Chat Modes**:
  * **Permanent Chats**: Persistent discussions until manually closed or deleted by the owner.
  * **Temporary Chats**: Self-destructing rooms with countdown timers (10m, 20m, 30m, 1h, 6h, 24h, custom).
* **Sender-Controlled Ephemeral Media**:
  * Sender sets expiration timer (30s, 1m, 5m, 10m, 20m, custom).
  * **Allow Save**: Recipient can save to in-app Saved Media panel.
  * **Allow Download**: Strict backend-enforced download control.
  * **Crucial Rule**: Saving media **never** resets or extends its expiration. When original media expires, the physical file is unlinked from server disk, and Saved Media shows `[Media expired]`.
* **Zero Server Footprint**: Automated background worker cleans up expired chats, media files, and invitation tokens every 10 seconds.
* **One-Time Invitations**: Burn-after-join links that immediately invalidate once used.
* **QR Code Sharing**: Instant QR code generation for mobile scanning.
* **MCA Student-Friendly Code**: Written cleanly in simple, modular JavaScript (React + Node.js + MongoDB + Socket.IO) without convoluted abstractions.
* **Comprehensive PDF Guide Included**: Open `smokerX_private_chat_guide.pdf` for full architecture diagrams, database schemas, REST APIs, Socket.IO events, and Viva Q&A!

---

## 📁 Consolidated Project Folder Structure

Everything is contained in this single folder so you can open it directly in VS Code:

```text
smokerXApp/
├── backend/                        # Node.js & Express Real-Time API Server
│   ├── config/
│   │   └── db.js                   # MongoDB Connection Logic
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Logout, Profile
│   │   ├── chatController.js       # Create Chat, List, End, Revoke
│   │   ├── invitationController.js # Verify token, Join room
│   │   ├── mediaController.js      # Ephemeral upload, view, save, download
│   │   └── messageController.js    # Send, Edit, Delete, Reaction
│   ├── jobs/
│   │   └── cleanupJob.js           # 10-second Automated Background Disk Cleanup
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT & HTTP-Only cookie verification
│   │   ├── chatMiddleware.js       # Chat participant authorization
│   │   ├── rateLimiter.js          # DDoS & Brute-force protection
│   │   └── uploadMiddleware.js     # Multer MIME & 10MB file limit
│   ├── models/
│   │   ├── Chat.js                 # Chat document schema & countdowns
│   │   ├── Invitation.js           # Unique random tokens & one-time flags
│   │   ├── Media.js                # Storage path, expiration, save/download flags
│   │   ├── Message.js              # Real-time messages & reactions
│   │   ├── SavedMedia.js           # In-app vault references
│   │   └── User.js                 # User profile & bcrypt password
│   ├── routes/                     # Clean Express route declarations
│   ├── socket/
│   │   └── socketHandler.js        # Socket.IO rooms, typing, read receipts
│   ├── uploads/                    # Temporary media file storage (auto-deleted)
│   ├── utils/
│   │   └── tokenGenerator.js       # Non-guessable random token generator
│   ├── .env                        # Server configuration (Ports, MongoDB URI, Secret)
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Application entry point
│
├── frontend/                       # React 18 + Vite + Tailwind + DaisyUI
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/               # MessageBubble, ChatInput, ExpirationBanner
│   │   │   ├── common/             # Navbar, Footer, ThemeToggle, ConnectionStatus
│   │   │   └── invitation/         # ShareLinkCard, QRCodeModal
│   │   ├── hooks/                  # useSocket, useCountdown
│   │   ├── pages/                  # 14 Full Responsive Pages
│   │   │   ├── LandingPage.jsx     # Hero, quick join, features
│   │   │   ├── LoginPage.jsx       # Demo 1-click accounts
│   │   │   ├── RegisterPage.jsx    # Secure registration
│   │   │   ├── DashboardPage.jsx   # Active, temporary, permanent chat tabs
│   │   │   ├── CreateChatPage.jsx  # Duration selector, media permission defaults
│   │   │   ├── JoinChatPage.jsx    # Token verification preview & Guest join
│   │   │   ├── ChatRoomPage.jsx    # Real-time chat, typing, upload, reactions
│   │   │   ├── SavedMediaPage.jsx  # In-app media vault with expiry badges
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── ExpiredChatPage.jsx
│   │   ├── redux/                  # Redux Toolkit slices (auth, chat, media)
│   │   ├── routes/                 # Protected routes & App Router
│   │   ├── services/               # Axios API instance
│   │   ├── socket/                 # Socket.IO client singleton
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── generate_pdf_guide.py           # Standalone Python script to regenerate PDF
├── smokerX_private_chat_guide.pdf  # Comprehensive Project & Architecture PDF Guide
└── README.md                       # This file
```

---

## 🚀 How to Run in VS Code (Step-by-Step)

### Prerequisites

* [Node.js](https://nodejs.org/) (v18 or v20+ recommended)
* [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) connection string.
* [Python 3](https://www.python.org/) (optional, only if you want to regenerate the PDF guide).

---

### Step 1: Open the Project in VS Code

1. Open VS Code.
2. Click **File** ➔ **Open Folder...**
3. Select the `smokerXApp` folder.

---

### Step 2: Start MongoDB

Make sure MongoDB is running. If you are using local MongoDB on Windows, it typically runs as a service automatically:
```powershell
# Verify local MongoDB status (or start it)
net start MongoDB
```
*Note: In `backend/.env`, the default connection string is `mongodb://127.0.0.1:27017/smokerxapp`.*

---

### Step 3: Run the Backend Server

Open a terminal in VS Code (`Ctrl + ~`):

```bash
cd backend
npm install   # (already installed if node_modules exists)
npm run dev
```

You should see:
```text
[Database] MongoDB Connected successfully to mongodb://127.0.0.1:27017/smokerxapp
[Cleanup] Background cleanup worker initialized (running every 10s)
[Server] smokerX private chat backend running in development mode on port 5000
[Server] Production Domain: https://SmokerX.com
```

---

### Step 4: Run the Frontend Client

Open a **second terminal tab** in VS Code:

```bash
cd frontend
npm install   # (already installed if node_modules exists)
npm run dev
```

You should see:
```text
  VITE v6.1.0  ready in 250 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

### Step 5: Test Real-Time 1-to-1 Communication

1. **Window 1 (User A)**:
   - Open Chrome and visit `http://localhost:5173`.
   - Click **Sign In**.
   - Click the quick button **"Fill Demo User A (Alice)"** and click **Sign In**.
   - Click **Create Chat**.
   - Enter Chat Name (e.g. `MCA Project Discussion`).
   - Select **Temporary Chat** (e.g., `10 minutes`) or **Permanent Chat**.
   - Click **Create Private Chat**.
   - You will see the **Invitation Link Card** and **QR Code**. Click **Copy Link**.

2. **Window 2 (User B)**:
   - Open a **New Incognito Window** (or another browser like Edge/Firefox).
   - Paste the copied invitation link (e.g. `http://localhost:5173/join/Ab7Kx92Lm`).
   - You will see the **Private Chat Invitation Preview** showing inviter name and chat duration.
   - Click **Sign In** and use **"Fill Demo User B (Bob)"**, or join as a **Guest**.
   - Click **Join Chat**.

3. **Experience Real-Time Chat & Ephemeral Media**:
   - Both users are now in the private room!
   - Type in Window 1 ➔ Window 2 displays **"Alice is typing..."** in real time.
   - Send a message ➔ instantly appears in Window 2 with checkmarks (**Sent / Delivered / Read**).
   - Click the **Image icon** ➔ select an image ➔ set **Expires in 30 seconds** ➔ choose **Allow Save: ON**, **Allow Download: OFF**.
   - User B sees the image and a live countdown badge `Photo expires in 28s`.
   - User B clicks **Save** ➔ Image appears in User B's **Saved Media** tab.
   - User B notices there is **no download button** (and calling download API returns 403 Forbidden).
   - When 30 seconds elapse, the server's background job unlinks the image file from `backend/uploads/`, Socket.IO emits `mediaExpired`, and both windows automatically replace the image with **"Media expired"**.
   - Check User B's Saved Media tab ➔ it also says **"Media expired"**!

---

## 🔒 Security Architecture Highlights

1. **Backend as Source of Truth**:
   - React timers are purely visual.
   - The backend validates `expiresAt` on every single message, API call, and Socket.IO packet.
   - If a chat expires, any new message request receives `HTTP 410 Gone`.

2. **Physical Disk Unlinking**:
   - Ephemeral media is not just marked hidden; `fs.promises.unlink()` physically deletes the file from server disk.

3. **Granular Download Authorization**:
   - `/api/media/:mediaId/download` checks if the requester is the original sender OR if `media.allowDownload === true`.
   - Unauthorized attempts return `403 Forbidden`.

4. **Cryptographic Invitation Tokens**:
   - Uses `crypto.randomBytes` to generate high-entropy tokens. Database ObjectIds are never exposed in URLs.

5. **HTTP-Only Cookies & Helmet**:
   - JWT tokens are stored in `httpOnly` secure cookies to prevent XSS attacks.
   - Helmet sets strict security headers against clickjacking, MIME sniffing, and cross-origin leaks.

---

## 📄 PDF Guide (`smokerX_private_chat_guide.pdf`)

Inside the root directory, you'll find `smokerX_private_chat_guide.pdf`.
To regenerate it at any time, run:

```bash
python generate_pdf_guide.py
```

It contains:
* System Architecture & Component Interactions
* Detailed MongoDB Data Dictionary
* REST API Endpoints with Request/Response JSON
* Socket.IO Event Lifecycles
* Step-by-Step Viva Presentation Questions & Model Answers

---

## 🎓 Viva Questions Cheat Sheet for Students

* **Why Socket.IO instead of REST polling?**
  * *Answer:* REST polling creates massive HTTP overhead and high latency. Socket.IO keeps a single persistent TCP connection for instant sub-50ms message delivery and typing indicators.
* **Does saving an image reset its countdown?**
  * *Answer:* No! In smokerX private chat, saving only records a reference in `SavedMedia`. The original `Media.expiresAt` remains fixed. Once expired, the physical file is deleted and the saved record shows "Media expired".
* **How are downloads protected?**
  * *Answer:* Download protection is enforced in the Express route controller (`mediaController.js`). If `allowDownload` is false and the user is not the sender, the server rejects the request with HTTP 403 Forbidden.

---

**smokerX private chat** — Designed for MCA Project Excellence & Real-World Privacy.
