# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- A terminal/command prompt
- A modern web browser

## Installation

### Option 1: Automated Setup (Recommended)

**Linux/macOS:**
```bash
chmod +x setup.sh
./setup.sh
```

**Windows (PowerShell):**
```powershell
.\setup.ps1
```

The script will:
- ✅ Check Node.js version
- ✅ Install all dependencies
- ✅ Create environment files
- ✅ Generate secure JWT secret
- ✅ Configure database

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Setup environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Generate JWT secret (Linux/macOS)
openssl rand -base64 32

# 3. Generate JWT secret (Windows PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# 4. Edit server/.env and paste the JWT secret
# Replace: JWT_SECRET=your-super-secret-jwt-key...
# With: JWT_SECRET=<your-generated-secret>

# 5. (Optional) Configure PostgreSQL in server/.env
# Or leave as SQLite for development
```

## Start the Application

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## First Use

### 1. Create an Account

1. Open http://localhost:5173
2. Click "Create one" on login page
3. Fill in:
   - Username (3-30 alphanumeric characters)
   - Password (minimum 8 characters)
   - Email (optional)
4. Click "Create Account"

**Note:** This generates your encryption keys locally. It may take a few seconds.

### 2. Create a Channel

1. Click the **+** button next to "Channels"
2. Enter a channel name (e.g., "general")
3. Click "Create"

### 3. Send a Message

1. Select your channel from the sidebar
2. Type a message in the input box
3. Press Enter or click Send
4. Your message is encrypted before sending! 🔒

### 4. Try Voice Calling

1. Click "Join Call" in the right panel
2. Allow microphone access when prompted
3. Open another browser window (incognito mode)
4. Login with a different account
5. Join the same channel and call
6. You should hear each other!

## Testing with Multiple Users

### Option 1: Multiple Browser Windows

1. Open your normal browser window (User 1)
2. Open an incognito/private window (User 2)
3. Register different accounts in each
4. Chat between them!

### Option 2: Different Browsers

1. Use Chrome for User 1
2. Use Firefox for User 2
3. Register different accounts
4. Chat between browsers

## Common Commands

```bash
# Start both client and server
npm run dev

# Start only server
npm run dev:server

# Start only client
npm run dev:client

# Build for production
npm run build

# Install dependencies
npm install
```

## Troubleshooting

### Port Already in Use

**Error:** `Port 3001 is already in use`

**Solution:**
```bash
# Linux/macOS
lsof -ti:3001 | xargs kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### Database Connection Error

**Error:** `Unable to connect to database`

**Solution:**
- Check if PostgreSQL is running
- Verify DATABASE_URL in server/.env
- Or switch to SQLite: `DATABASE_URL=sqlite:./database.sqlite`

### WebSocket Connection Failed

**Error:** `WebSocket connection failed`

**Solution:**
- Ensure backend is running on port 3001
- Check VITE_WS_URL in client/.env
- Verify no firewall blocking connections

### Microphone Access Denied

**Error:** `Failed to access microphone`

**Solution:**
- Allow microphone access in browser settings
- Check browser permissions
- Try HTTPS (required for some browsers)

### Encryption Keys Not Generated

**Error:** `Failed to generate keys`

**Solution:**
- Clear browser cache and localStorage
- Try a different browser
- Check browser console for errors

## Environment Variables

### Server (server/.env)

```env
PORT=3001                          # Server port
NODE_ENV=development               # Environment
DATABASE_URL=sqlite:./database.sqlite  # Database
JWT_SECRET=<generated-secret>      # JWT signing key
CLIENT_URL=http://localhost:5173   # Frontend URL
STUN_SERVER=stun:stun.l.google.com:19302  # STUN server
```

### Client (client/.env)

```env
VITE_API_URL=http://localhost:3001   # Backend API
VITE_WS_URL=http://localhost:3001    # WebSocket server
```

## Project Structure

```
encrypted-chat/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Login, Register, Chat
│   │   ├── services/    # API, encryption, WebRTC
│   │   └── contexts/    # Auth, Socket
│   └── package.json
│
├── server/              # Node.js backend
│   ├── src/
│   │   ├── models/      # Database models
│   │   ├── routes/      # API endpoints
│   │   ├── socket/      # Real-time handlers
│   │   └── server.js    # Entry point
│   └── package.json
│
└── package.json         # Root package
```

## Key Features to Try

### 🔐 End-to-End Encryption
- All messages encrypted before sending
- Server cannot read your messages
- Forward secrecy protects past messages

### 💬 Real-time Messaging
- Instant message delivery
- Typing indicators
- Online/offline status

### 🎙️ Voice Calling
- High-quality audio
- Peer-to-peer connection
- Encrypted with DTLS-SRTP

### 🎨 Beautiful UI
- Dark midnight theme
- Rounded corners everywhere
- Discord-like layout

## Next Steps

1. **Read the Documentation**
   - [README.md](README.md) - Full setup guide
   - [ARCHITECTURE.md](ARCHITECTURE.md) - How it works
   - [SECURITY.md](SECURITY.md) - Security details

2. **Deploy to Production**
   - [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
   - Deploy frontend to Vercel
   - Deploy backend to Railway

3. **Contribute**
   - [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guide
   - Report bugs
   - Suggest features
   - Submit pull requests

## Getting Help

- 📖 Check the documentation
- 🐛 Search existing issues
- 💬 Open a new issue
- 📧 Contact maintainers

## Security Note

⚠️ **Development Mode**: This setup is for development only.

For production:
- Use HTTPS (required for WebRTC)
- Use strong JWT secrets
- Use PostgreSQL (not SQLite)
- Enable rate limiting
- Review security checklist in SECURITY.md

## Tips

### Performance
- Use Chrome or Firefox for best WebRTC performance
- Close unused tabs to free resources
- Use wired internet for voice calls

### Privacy
- Messages are end-to-end encrypted
- Server cannot read message content
- Metadata (who, when) is visible to server

### Development
- Use React DevTools for debugging
- Check browser console for errors
- Monitor server logs in terminal

## Keyboard Shortcuts

- **Enter**: Send message
- **Ctrl/Cmd + K**: Focus message input
- **Esc**: Close modals

## What's Next?

Try these features:
- Create multiple channels
- Test voice calling with a friend
- Send encrypted messages
- Check online/offline status
- Try typing indicators

## Success Checklist

- [ ] Application starts without errors
- [ ] Can register a new account
- [ ] Can login with credentials
- [ ] Can create a channel
- [ ] Can send and receive messages
- [ ] Can see online/offline status
- [ ] Can join voice call
- [ ] Can hear audio in call
- [ ] Can mute/unmute microphone

If all checked, you're ready to go! 🎉

---

**Need more help?** Check [README.md](README.md) for detailed documentation.
