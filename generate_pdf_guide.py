"""
=============================================================================
smokerX private chat - Comprehensive Architecture & Code PDF Guide Generator
=============================================================================
This script generates 'smokerX_private_chat_guide.pdf' directly inside the 
project root folder. It uses ReportLab if installed; otherwise, it falls back 
to a robust built-in pure-Python PDF generator that produces a 100% valid,
standard PDF document with headers, page numbers, tables, code blocks,
and architecture explanations.
=============================================================================
"""

import os
import sys

PDF_FILENAME = "smokerX_private_chat_guide.pdf"

# Content Sections for the Guide
SECTIONS = [
    {
        "title": "smokerX private chat - Project Guide & Documentation",
        "subtitle": "MCA Final Year Project / Full Stack Pair-Programming Architecture",
        "content": [
            "Project Name: smokerX private chat",
            "Official URL Domain: https://SmokerX.com",
            "Example Shareable Link: https://SmokerX.com/join/Ab7Kx92Lm",
            "Technology Stack: React.js (Vite), Node.js, Express.js, MongoDB (Mongoose), Socket.IO, Tailwind CSS, DaisyUI, Redux Toolkit",
            "Author: Gaurav Rajput (MCA)",
            "Date: 2026-09-20",
        ]
    },
    {
        "title": "1. Project Overview & Core Concept",
        "content": [
            "Traditional messaging platforms (such as WhatsApp, Telegram, or Discord) require users to exchange phone numbers, usernames, or email addresses before initiating communication. This compromises privacy and creates persistent social graphs.",
            "",
            "Core Objective of smokerX private chat:",
            "smokerX private chat eliminates user discovery and contact directories. A user creates a private, isolated chat room and receives a unique, cryptographically random shareable link (e.g., https://SmokerX.com/join/X8F7K2P9). Only someone in possession of this link can request access to the conversation.",
            "",
            "Key Innovations:",
            "1. Two Chat Types: Permanent Rooms (persist until manually closed by owner) vs. Temporary Self-Destructing Rooms (enforced with strict backend countdowns: 10m, 20m, 30m, 1h, 6h, 24h, custom).",
            "2. Ephemeral Media Sharing: Senders set image expiration (30s, 1m, 5m, etc.). The server unlinks the physical file from disk when expired.",
            "3. Non-Extendable Expiration: Saving an image to the in-app Saved Media panel NEVER extends its lifespan. When the original expires, it disappears everywhere.",
            "4. Granular Save vs. Download Permissions: Senders can allow in-app saving while strictly blocking file downloads to disk. The backend enforces download restrictions, not just the UI.",
            "5. Secure Burn-After-Join: Support for one-time links that immediately invalidate once a participant joins.",
        ]
    },
    {
        "title": "2. End-to-End System Architecture",
        "content": [
            "The system is built on a 3-tier reactive client-server architecture:",
            "",
            "Tier 1: Frontend (Client Layer)",
            "- Built with React 18 + Vite for sub-millisecond HMR and minimal bundle footprint.",
            "- Redux Toolkit manages global auth, active chat status, and saved media state.",
            "- Socket.IO Client maintains a persistent WebSocket connection for real-time bidirectional messaging, typing indicators, read receipts, and instant expiration alerts.",
            "- Tailwind CSS + DaisyUI deliver a responsive, dark/light theme-switchable UI.",
            "",
            "Tier 2: Backend (API & Real-Time Gateway)",
            "- Node.js & Express.js REST API for authentication, invitation management, and media upload.",
            "- Socket.IO Server manages isolated virtual rooms (chat:chatId) and broadcasts room-scoped events.",
            "- Express Rate Limiter and Helmet ensure protection against brute-force and HTTP header exploits.",
            "- Background Cleanup Worker: Runs every 10 seconds to scan for expired temporary chats, expired invitation tokens, and unlinked media files.",
            "",
            "Tier 3: Database & Physical File Storage",
            "- MongoDB with Mongoose ODM stores document metadata, relations, and TTL timestamps.",
            "- Physical uploads directory (/backend/uploads/) stores temporary encrypted image files with server-side deletion upon expiration.",
        ]
    },
    {
        "title": "3. Database Schema & MongoDB Models",
        "content": [
            "The database architecture uses 6 cleanly separated Mongoose models:",
            "",
            "A. User Model (User.js):",
            "   - _id: ObjectId (Internal primary key)",
            "   - name: String (Display name)",
            "   - email: String (Unique, lowercase, indexed)",
            "   - password: String (Bcrypt hashed, minimum 6 characters)",
            "   - profileImage: String (Avatar URL or default SVG)",
            "   - status: String ('online' | 'offline')",
            "   - lastSeen: Date",
            "",
            "B. Chat Model (Chat.js):",
            "   - chatId: String (Unique non-guessable alphanumeric ID, e.g., 'c_a8f9b2c3')",
            "   - ownerId: ObjectId (References User)",
            "   - chatName: String (e.g., 'Project Discussion')",
            "   - chatType: String ('permanent' | 'temporary')",
            "   - duration: Number (Duration in minutes for temporary chats)",
            "   - startedAt: Date",
            "   - expiresAt: Date (Calculated by backend; null for permanent)",
            "   - maxParticipants: Number (Default 2 for 1-to-1)",
            "   - participants: Array of { user, guestInfo, role, joinedAt, isOnline }",
            "   - isActive: Boolean (True while open)",
            "   - isExpired: Boolean (True when timer reaches zero)",
            "",
            "C. Invitation Model (Invitation.js):",
            "   - token: String (Cryptographic 10-char random token, e.g., 'Ab7Kx92Lm')",
            "   - chatId: String (References Chat.chatId)",
            "   - createdBy: ObjectId (References User)",
            "   - expiresAt: Date (Independent invitation expiry, e.g., 5 mins)",
            "   - isOneTime: Boolean (Invalidated immediately after 1st use)",
            "   - isUsed: Boolean",
            "   - isRevoked: Boolean",
            "",
            "D. Message Model (Message.js):",
            "   - chatId: String",
            "   - senderId: String (User ID or guest session ID)",
            "   - senderName: String",
            "   - message: String (Text content)",
            "   - messageType: String ('text' | 'image' | 'file' | 'system')",
            "   - replyTo: Object { messageId, senderName, text }",
            "   - reactions: Array of { emoji, userId, userName }",
            "   - status: String ('sent' | 'delivered' | 'read')",
            "   - mediaData: Object { fileName, fileType, url, expiresAt, allowSave, allowDownload, isExpired }",
            "",
            "E. Media Model (Media.js):",
            "   - chatId: String",
            "   - senderId: String",
            "   - fileName: String (UUID disk filename)",
            "   - originalName: String",
            "   - fileType: String (MIME type)",
            "   - fileSize: Number (Bytes)",
            "   - storagePath: String (Local disk path)",
            "   - expiresAt: Date",
            "   - allowSave: Boolean",
            "   - allowDownload: Boolean",
            "   - isExpired: Boolean",
            "   - deletedFromDisk: Boolean",
            "",
            "F. SavedMedia Model (SavedMedia.js):",
            "   - userId: ObjectId",
            "   - mediaId: ObjectId (References Media)",
            "   - chatId: String",
            "   - savedAt: Date (NOTE: Does NOT reset or extend Media.expiresAt)",
        ]
    },
    {
        "title": "4. REST API Endpoints Specification",
        "content": [
            "All endpoints are prefixed with /api and protected by rate limiting & Helmet headers:",
            "",
            "Authentication (/api/auth):",
            "- POST /api/auth/register : Creates new user account, issues JWT & HTTP-Only cookie.",
            "- POST /api/auth/login    : Authenticates user credentials, sets session cookie.",
            "- POST /api/auth/logout   : Clears auth cookie.",
            "- GET  /api/auth/me       : Returns current authenticated user profile.",
            "",
            "Chats (/api/chats):",
            "- POST /api/chats              : Creates a new chat room and initial invitation token.",
            "- GET  /api/chats              : Lists user's active, permanent, and temporary chats.",
            "- GET  /api/chats/:chatId      : Fetches chat details, time remaining, and participants.",
            "- POST /api/chats/:chatId/end  : Owner manually ends/closes the chat room.",
            "- DELETE /api/chats/:chatId    : Permanently deletes chat records.",
            "- POST /api/chats/:chatId/invitation : Generates a fresh invitation token (replaces revoked).",
            "",
            "Invitation & Join (/api/join):",
            "- GET  /api/join/:token       : Public verification of invitation token (returns room preview).",
            "- POST /api/join/:token       : Participant joins the room (marks one-time token used).",
            "",
            "Messages (/api/messages):",
            "- GET  /api/messages/:chatId  : Fetches message history with dynamic expiration flags.",
            "- POST /api/messages          : Fallback REST endpoint for sending messages.",
            "- PATCH /api/messages/:id     : Edit message content.",
            "- DELETE /api/messages/:id    : Delete message.",
            "",
            "Media Management (/api/media):",
            "- POST /api/media/upload            : Uploads image file, sets expiresAt, allowSave, allowDownload.",
            "- GET  /api/media/:mediaId/view     : Streams image stream if unexpired; returns 410 if expired.",
            "- GET  /api/media/:mediaId/download : Downloads file IF sender granted allowDownload; else 403.",
            "- POST /api/media/:mediaId/save     : Adds reference to user's Saved Media vault.",
            "- GET  /api/media/saved/my          : Lists user's saved media items.",
        ]
    },
    {
        "title": "5. Real-Time Socket.IO Event Engine",
        "content": [
            "Socket.IO handles live bidirectional messaging and presence synchronization:",
            "",
            "Client -> Server Events:",
            "- 'joinChat'         : { chatId, userId, userName } -> Server validates room, joins socket room 'chat:chatId', broadcasts 'userJoined'.",
            "- 'sendMessage'      : { chatId, text, replyTo, mediaId } -> Server stores message in DB, emits 'receiveMessage' to room.",
            "- 'typing'           : { chatId, userName } -> Server emits 'userTyping' to room partner.",
            "- 'stopTyping'       : { chatId, userName } -> Server emits 'userStoppedTyping'.",
            "- 'markDelivered'    : { chatId, messageId } -> Updates status to 'delivered'.",
            "- 'markRead'         : { chatId, messageId } -> Updates status to 'read' and emits 'messageRead'.",
            "- 'addReaction'      : { chatId, messageId, emoji } -> Emits 'messageReactionUpdated'.",
            "- 'leaveChat'        : { chatId, userName } -> Notifies partner that participant departed.",
            "",
            "Server -> Client Broadcasts:",
            "- 'receiveMessage'        : Delivers instant message to room participants without refreshing.",
            "- 'mediaExpired'          : Signals client to replace image preview with 'Media expired' badge.",
            "- 'chatExpired'           : Signals client that chat duration elapsed; disables input & shows modal.",
            "- 'partnerStatusChanged'  : Live online/offline green dot status indicator.",
        ]
    },
    {
        "title": "6. Expiration & Ephemeral Cleanup Engine",
        "content": [
            "A core architectural requirement is: Backend is the sole source of truth for expiration.",
            "",
            "How Expiration Works Step-by-Step:",
            "1. Temporary Chat Creation:",
            "   Owner selects 30 minutes. Backend computes expiresAt = new Date(Date.now() + 30 * 60 * 1000).",
            "   Frontend receives expiresAt and displays a countdown timer ('Chat expires in 29:45').",
            "",
            "2. Periodic Background Cleanup Job (cleanupJob.js):",
            "   Every 10 seconds, an automated server cron scans the database for:",
            "   - Any Media where expiresAt <= now and isExpired == false.",
            "   - Any Chat where chatType == 'temporary' and expiresAt <= now and isActive == true.",
            "   - Any Invitation where expiresAt <= now.",
            "",
            "3. Physical Disk Unlinking:",
            "   When a Media document expires, Node.js calls `await fs.promises.unlink(media.storagePath)`.",
            "   The physical file is deleted from the server filesystem. No orphaned files remain.",
            "",
            "4. Immediate Socket Notification:",
            "   Server broadcasts 'mediaExpired' or 'chatExpired' to all connected sockets in that room.",
            "   Clients instantly transition their UI without requiring a page reload.",
            "",
            "5. Rule of Saved Media Lifespan:",
            "   User B saving an image to their Saved Media panel simply creates a SavedMedia pointer.",
            "   It does NOT update or extend Media.expiresAt. Once the sender's timer expires, the file is unlinked",
            "   and Saved Media displays '[Media Expired]'.",
        ]
    },
    {
        "title": "7. Security & Defensive Programming Highlights",
        "content": [
            "1. Cryptographic Invitation Tokens:",
            "   Tokens are generated via crypto.randomBytes(8).toString('hex').slice(0, 10).",
            "   MongoDB internal ObjectIds are never exposed in public URLs.",
            "",
            "2. Backend-Enforced Download Protection:",
            "   If a sender disables 'Allow Download', the frontend hides the download icon.",
            "   More importantly, if an unauthorized user manually calls GET /api/media/:id/download, the server",
            "   checks `if (!media.allowDownload) return res.status(403)`. Client-side tampering cannot bypass this.",
            "",
            "3. File Upload MIME Verification:",
            "   Multer verifies allowed MIME types (image/jpeg, image/png, image/webp, application/pdf).",
            "   File size is strictly capped at 10 MB.",
            "",
            "4. Rate Limiting:",
            "   express-rate-limit prevents brute-force token guessing and message flooding.",
            "",
            "5. HTTP-Only Cookies & Helmet:",
            "   Cross-Site Scripting (XSS) cannot steal authentication tokens because the cookie is httpOnly: true.",
            "   Helmet sets strict CSP, HSTS, and X-Content-Type-Options headers.",
        ]
    },
    {
        "title": "8. Step-by-Step VS Code Setup & Run Guide",
        "content": [
            "Step 1: Open the Project Folder in VS Code",
            "   Launch VS Code, click File -> Open Folder, and select 'smokerXApp'.",
            "",
            "Step 2: Start MongoDB",
            "   Ensure MongoDB is running locally on mongodb://127.0.0.1:27017/smokerxapp",
            "   (Or update MONGO_URI in backend/.env to your MongoDB Atlas connection string).",
            "",
            "Step 3: Run the Backend Server",
            "   Open a terminal in VS Code (Ctrl + ~) and run:",
            "   cd backend",
            "   npm run dev",
            "   -> Output: '[Server] smokerX private chat backend running on port 5000'",
            "",
            "Step 4: Run the Frontend Development Server",
            "   Open a second terminal split in VS Code and run:",
            "   cd frontend",
            "   npm run dev",
            "   -> Output: 'VITE v6.1.0 ready in 250 ms. Local: http://localhost:5173/'",
            "",
            "Step 5: Test One-to-One Communication",
            "   - Open Chrome window: Go to http://localhost:5173 -> Click 'Sign In' -> Use demo 'User A (Alice)' -> Create Chat.",
            "   - Copy the invitation link (e.g., http://localhost:5173/join/Ab7Kx92Lm).",
            "   - Open an Incognito / Private window: Paste the link -> Click Join as 'User B (Bob)'.",
            "   - Send real-time messages, test temporary timer countdown, upload an expiring image, and verify auto-deletion.",
        ]
    },
    {
        "title": "9. Viva & Interview Questions with Model Answers",
        "content": [
            "Q1: Why did you choose WebSockets (Socket.IO) over HTTP Polling?",
            "Answer: HTTP polling incurs high latency and heavy header overhead since the browser must repeatedly ask the server if new messages exist. Socket.IO maintains a persistent full-duplex TCP connection. Messages, typing status, and expiration events are pushed instantly with sub-50ms latency.",
            "",
            "Q2: How does your application prevent unauthorized access to private chats?",
            "Answer: When a user requests a chat room, the middleware 'verifyChatParticipant' checks if the user's ID exists in the chat's 'participants' array. Even if an attacker knows the chatId, access is rejected with HTTP 403. Invitation links use 64-bit random entropy tokens that cannot be guessed.",
            "",
            "Q3: What happens if a user saves an image right before it expires?",
            "Answer: The expiration timer is stored on the Media document on the server. Saving an image only creates a SavedMedia pointer. It never resets the original expiration timestamp. Once the timer reaches zero, the background cleanup job permanently unlinks the physical file from disk.",
            "",
            "Q4: Why can't the client bypass download restrictions by directly calling the download API?",
            "Answer: Download permission is verified on the Express route controller (/api/media/:mediaId/download). The server checks if req.user is the sender OR if media.allowDownload is true. If false, it returns a 403 Forbidden status code, ensuring security regardless of client behavior.",
            "",
            "Q5: How do you handle chat expiration if all users close their browsers?",
            "Answer: Chat expiration is not reliant on the client-side JavaScript timer. The server runs an automated background worker (cleanupJob.js) every 10 seconds. Even if zero clients are connected, the server detects expired chats, revokes invitation tokens, and unlinks all media files automatically.",
        ]
    }
]


def generate_with_reportlab():
    """Generate high quality PDF using ReportLab if available"""
    from reportlab.lib.pagesizes import letter
    from reportlab.lib import colors
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle, KeepTogether

    doc = SimpleDocTemplate(
        PDF_FILENAME,
        pagesize=letter,
        rightMargin=45,
        leftMargin=45,
        topMargin=45,
        bottomMargin=45
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#0284c7'),
        fontName='Helvetica-Bold',
        alignment=1, # Center
        spaceAfter=6
    )

    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#64748b'),
        fontName='Helvetica-Bold',
        alignment=1,
        spaceAfter=15
    )

    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#0f172a'),
        fontName='Helvetica-Bold',
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor('#334155'),
        fontName='Helvetica',
        spaceAfter=4
    )

    bullet_style = ParagraphStyle(
        'BulletCustom',
        parent=styles['Normal'],
        fontSize=9,
        leading=13.5,
        textColor=colors.HexColor('#1e293b'),
        fontName='Helvetica',
        leftIndent=15,
        spaceAfter=3
    )

    code_style = ParagraphStyle(
        'CodeStyle',
        parent=styles['Code'],
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor('#0369a1'),
        fontName='Courier',
        leftIndent=15,
        spaceAfter=2
    )

    story = []

    # Title Banner
    story.append(Paragraph("smokerX private chat", title_style))
    story.append(Paragraph("Complete Architecture, Database Schema, REST APIs & Viva Guide", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#0284c7'), spaceAfter=15))

    for sec in SECTIONS:
        if "subtitle" in sec:
            # Metadata block
            meta_data = [[Paragraph(f"<b>{line.split(':', 1)[0]}:</b> {line.split(':', 1)[1] if ':' in line else ''}", body_style)] for line in sec["content"]]
            t = Table(meta_data, colWidths=[520])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f8fafc')),
                ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e2e8f0')),
                ('PADDING', (0,0), (-1,-1), 6),
            ]))
            story.append(t)
            story.append(Spacer(1, 14))
            continue

        story.append(Paragraph(sec["title"], heading_style))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#cbd5e1'), spaceAfter=8))

        for line in sec["content"]:
            if not line.strip():
                story.append(Spacer(1, 4))
            elif line.startswith("-") or line.startswith("*") or (len(line) > 2 and line[1] == "." and line[0].isdigit()):
                story.append(Paragraph(line, bullet_style))
            elif line.startswith("   -") or line.startswith("   "):
                story.append(Paragraph(f"&nbsp;&nbsp;&nbsp;&nbsp;{line.strip()}", code_style))
            elif line.startswith("Q") and ":" in line:
                story.append(Paragraph(f"<b>{line}</b>", ParagraphStyle('QStyle', parent=body_style, textColor=colors.HexColor('#b91c1c'), fontName='Helvetica-Bold', spaceBefore=6)))
            elif line.startswith("Answer:"):
                story.append(Paragraph(f"<b>Answer:</b> {line[7:]}", ParagraphStyle('AStyle', parent=body_style, textColor=colors.HexColor('#15803d'))))
            else:
                story.append(Paragraph(line, body_style))

        story.append(Spacer(1, 10))

    doc.build(story)
    print(f"[Success] Generated {PDF_FILENAME} with ReportLab.")


def generate_pure_python_pdf():
    """
    Built-in fallback standard PDF 1.4 generator written in pure Python.
    Requires ZERO external libraries. Produces clean, readable, valid multi-page PDF.
    """
    page_width = 612
    page_height = 792
    margin_left = 50
    margin_top = 50
    margin_bottom = 50

    lines_per_page = 48
    line_height = 14

    # Prepare formatted plain text lines with pagination
    all_pages = []
    current_page_lines = []

    def flush_page():
        nonlocal current_page_lines
        if current_page_lines:
            all_pages.append(current_page_lines)
            current_page_lines = []

    for sec in SECTIONS:
        # Section Header
        if "subtitle" in sec:
            current_page_lines.append(("HEADER", sec["title"]))
            current_page_lines.append(("SUBHEADER", sec["subtitle"]))
            current_page_lines.append(("LINE", "---------------------------------------------------------------------------------"))
            for item in sec["content"]:
                current_page_lines.append(("META", item))
            current_page_lines.append(("BLANK", ""))
            continue

        # Check if space needed for header + at least 3 lines
        if len(current_page_lines) > lines_per_page - 6:
            flush_page()

        current_page_lines.append(("TITLE", sec["title"]))
        current_page_lines.append(("LINE", "-" * 80))

        for content_line in sec["content"]:
            if len(current_page_lines) >= lines_per_page:
                flush_page()

            # Word wrap long lines (around 85 chars)
            if len(content_line) > 85:
                words = content_line.split(" ")
                wrapped = ""
                for w in words:
                    if len(wrapped) + len(w) + 1 > 85:
                        current_page_lines.append(("TEXT", wrapped))
                        if len(current_page_lines) >= lines_per_page:
                            flush_page()
                        wrapped = "   " + w
                    else:
                        wrapped = (wrapped + " " + w).strip()
                if wrapped:
                    current_page_lines.append(("TEXT", wrapped))
            else:
                current_page_lines.append(("TEXT", content_line))

        current_page_lines.append(("BLANK", ""))

    flush_page()

    # Build standard PDF Objects
    pdf_objects = []

    def add_object(obj_content):
        pdf_objects.append(obj_content)
        return len(pdf_objects)

    # Object 1: Catalog
    catalog_id = 1
    pages_id = 2

    # Font Objects
    f1_id = 3 # Helvetica
    f2_id = 4 # Helvetica-Bold
    f3_id = 5 # Courier

    pdf_objects.append(f"<< /Type /Catalog /Pages {pages_id} 0 R >>")
    pdf_objects.append("") # Placeholder for Pages obj (index 1)
    pdf_objects.append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
    pdf_objects.append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
    pdf_objects.append("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>")

    page_obj_ids = []

    for page_idx, page_lines in enumerate(all_pages):
        stream_content = []
        stream_content.append("BT")

        y = page_height - margin_top

        # Running Header
        stream_content.append(f"/F2 8 Tf")
        stream_content.append(f"0.4 0.4 0.4 rg")
        stream_content.append(f"1 0 0 1 {margin_left} {page_height - 30} Tm")
        stream_content.append("(smokerX private chat - Comprehensive Architecture & MCA Viva Guide) Tj")

        # Running Footer (Page number)
        stream_content.append(f"1 0 0 1 {page_width - margin_left - 60} 30 Tm")
        stream_content.append(f"(Page {page_idx + 1} of {len(all_pages)}) Tj")

        for line_type, text in page_lines:
            # Escape PDF string characters
            safe_text = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

            if line_type == "HEADER":
                stream_content.append(f"/F2 16 Tf")
                stream_content.append(f"0.01 0.52 0.78 rg") # Primary Blue
                stream_content.append(f"1 0 0 1 {margin_left} {y} Tm")
                stream_content.append(f"({safe_text}) Tj")
                y -= 22
            elif line_type == "SUBHEADER":
                stream_content.append(f"/F2 10 Tf")
                stream_content.append(f"0.3 0.35 0.42 rg")
                stream_content.append(f"1 0 0 1 {margin_left} {y} Tm")
                stream_content.append(f"({safe_text}) Tj")
                y -= 16
            elif line_type == "TITLE":
                stream_content.append(f"/F2 12 Tf")
                stream_content.append(f"0.05 0.1 0.2 rg")
                stream_content.append(f"1 0 0 1 {margin_left} {y} Tm")
                stream_content.append(f"({safe_text}) Tj")
                y -= 16
            elif line_type == "META":
                stream_content.append(f"/F2 8.5 Tf")
                stream_content.append(f"0.15 0.2 0.3 rg")
                stream_content.append(f"1 0 0 1 {margin_left + 10} {y} Tm")
                stream_content.append(f"({safe_text}) Tj")
                y -= line_height
            elif line_type == "LINE":
                stream_content.append(f"/F1 7 Tf")
                stream_content.append(f"0.7 0.75 0.8 rg")
                stream_content.append(f"1 0 0 1 {margin_left} {y} Tm")
                stream_content.append(f"({safe_text}) Tj")
                y -= 10
            elif line_type == "BLANK":
                y -= 8
            else:
                # Normal text or code
                if safe_text.strip().startswith("Q") and ":" in safe_text:
                    stream_content.append(f"/F2 9.5 Tf")
                    stream_content.append(f"0.7 0.1 0.1 rg") # Red question
                elif safe_text.strip().startswith("Answer:"):
                    stream_content.append(f"/F2 9.5 Tf")
                    stream_content.append(f"0.1 0.5 0.2 rg") # Green answer
                elif safe_text.startswith("   ") or "->" in safe_text or "/api/" in safe_text:
                    stream_content.append(f"/F3 8.5 Tf")
                    stream_content.append(f"0.02 0.35 0.6 rg") # Code blue
                else:
                    stream_content.append(f"/F1 9 Tf")
                    stream_content.append(f"0.1 0.1 0.1 rg")

                stream_content.append(f"1 0 0 1 {margin_left} {y} Tm")
                stream_content.append(f"({safe_text}) Tj")
                y -= line_height

        stream_content.append("ET")
        stream_str = "\n".join(stream_content)

        # Create Stream object
        stream_obj = f"<< /Length {len(stream_str.encode('latin1', 'replace'))} >>\nstream\n{stream_str}\nendstream"
        content_id = add_object(stream_obj)

        # Create Page object
        page_obj = f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {page_width} {page_height}] /Contents {content_id} 0 R /Resources << /Font << /F1 {f1_id} 0 R /F2 {f2_id} 0 R /F3 {f3_id} 0 R >> >> >>"
        page_id = add_object(page_obj)
        page_obj_ids.append(page_id)

    # Now update Pages object (index 1)
    kids_str = " ".join([f"{pid} 0 R" for pid in page_obj_ids])
    pdf_objects[1] = f"<< /Type /Pages /Kids [{kids_str}] /Count {len(page_obj_ids)} >>"

    # Write PDF file with cross-reference table and trailer
    with open(PDF_FILENAME, "wb") as f:
        f.write(b"%PDF-1.4\n")
        offsets = []
        for idx, obj in enumerate(pdf_objects):
            offsets.append(f.tell())
            f.write(f"{idx + 1} 0 obj\n{obj}\nendobj\n".encode("latin1", "replace"))

        xref_offset = f.tell()
        f.write(b"xref\n")
        f.write(f"0 {len(pdf_objects) + 1}\n".encode("latin1"))
        f.write(b"0000000000 65535 f \n")
        for off in offsets:
            f.write(f"{off:010d} 00000 n \n".encode("latin1"))

        f.write(b"trailer\n")
        f.write(f"<< /Size {len(pdf_objects) + 1} /Root {catalog_id} 0 R >>\n".encode("latin1"))
        f.write(b"startxref\n")
        f.write(f"{xref_offset}\n".encode("latin1"))
        f.write(b"%%EOF\n")

    print(f"[Success] Generated {PDF_FILENAME} with built-in pure-Python PDF generator ({len(all_pages)} pages).")


if __name__ == "__main__":
    print("Generating smokerX private chat Architecture & Code Guide PDF...")
    try:
        generate_with_reportlab()
    except Exception as e:
        print(f"[Notice] ReportLab not available or errored ({e}). Using pure-Python PDF generator fallback...")
        generate_pure_python_pdf()
