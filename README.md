# Encrypted Chat Application

A production-ready, Discord-like chat application with end-to-end encryption and voice calling capabilities.

## Features

- **Real-time Messaging**: Instant text messaging with Socket.io
- **End-to-End Encryption**: Signal Protocol implementation (X3DH + Double Ratchet)
- **Voice Calling**: Peer-to-peer WebRTC voice calls with DTLS-SRTP encryption
- **Secure Authentication**: JWT-based auth with Argon2 password hashing
- **Modern UI**: Dark theme with rounded corners matching Discord aesthetics

## Tech Stack

- **Frontend**: React 18, Tailwind CSS, Socket.io-client, WebRTC
- **Backend**: Node.js, Express, Socket.io, PostgreSQL
- **Encryption**: libsignal-protocol-javascript
- **Deployment**: Vercel (frontend) + Railway/Render (backend)

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ (or use SQLite for local development)
- Modern browser with WebRTC support

## Local Setup

### 1. Clone and Install Dependencies

```bash
npm install
```

This will automatically install dependencies for both client and server.

### 2. Configure Environment Variables

#### Server Configuration

Create `server/.env`:

```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your configuration:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/encrypted_chat
# Or for SQLite: DATABASE_URL=sqlite:./database.sqlite

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS
CLIENT_URL=http://localhost:5173

# WebRTC STUN/TURN servers
STUN_SERVER=stun:stun.l.google.com:19302
# Optional TURN server for NAT traversal
# TURN_SERVER=turn:your-turn-server.com:3478
# TURN_USERNAME=username
# TURN_PASSWORD=password
```

#### Client Configuration

Create `client/.env`:

```bash
cp client/.env.example client/.env
```

Edit `client/.env`:

```env
VITE_API_URL=http://localhost:3001
VITE_WS_URL=http://localhost:3001
```

### 3. Database Setup

#### PostgreSQL

```bash
# Create database
createdb encrypted_chat

# Run migrations (server will auto-create tables on first run)
npm run dev:server
```

#### SQLite (Alternative)

The app will automatically create the SQLite database file on first run.

### 4. Start Development Servers

```bash
# Start both client and server
npm run dev

# Or start individually:
npm run dev:server  # Backend on http://localhost:3001
npm run dev:client  # Frontend on http://localhost:5173
```

### 5. Access the Application

Open http://localhost:5173 in your browser.

## Production Deployment

### Frontend (Vercel)

1. **Push to GitHub**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Deploy to Vercel**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd client
vercel --prod
```

Or use the Vercel dashboard:
- Import your GitHub repository
- Set root directory to `client`
- Set build command: `npm run build`
- Set output directory: `dist`
- Add environment variables from `client/.env.example`

### Backend (Railway/Render/Heroku)

#### Option 1: Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
cd server
railway login
railway init
railway up
```

Add environment variables in Railway dashboard.

#### Option 2: Render

1. Create new Web Service on Render
2. Connect your GitHub repository
3. Set root directory: `server`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from `server/.env.example`

#### Option 3: Heroku

```bash
cd server
heroku create your-app-name
heroku addons:create heroku-postgresql:mini
git subtree push --prefix server heroku main
```

### Environment Variables for Production

Update your production environment variables:

**Client (Vercel)**:
```env
VITE_API_URL=https://your-backend.railway.app
VITE_WS_URL=https://your-backend.railway.app
```

**Server (Railway/Render)**:
```env
NODE_ENV=production
PORT=3001
DATABASE_URL=<provided-by-hosting>
JWT_SECRET=<generate-new-secure-secret>
CLIENT_URL=https://your-app.vercel.app
STUN_SERVER=stun:stun.l.google.com:19302
```

## Architecture

### Encryption Flow

1. **Key Exchange (X3DH)**:
   - Each user generates identity, signed pre-key, and one-time pre-keys
   - Keys stored on server (public) and client (private)
   - Initial message establishes shared secret

2. **Message Encryption (Double Ratchet)**:
   - Each message encrypted with unique key
   - Forward secrecy: compromising one key doesn't expose others
   - Self-healing: recovers from key compromise

3. **Storage**:
   - Messages stored as encrypted blobs in database
   - Server cannot decrypt message content
   - Clients decrypt locally using session keys

### WebRTC Voice Calling

1. **Signaling**: Socket.io coordinates peer connection setup
2. **ICE**: STUN/TURN servers handle NAT traversal
3. **Media**: DTLS-SRTP encrypts audio streams
4. **Peer-to-peer**: Direct connection between clients (server only for signaling)

## Project Structure

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── contexts/      # React contexts (Auth, Socket)
│   │   ├── services/      # API, encryption, WebRTC services
│   │   ├── hooks/         # Custom React hooks
│   │   ├── utils/         # Utility functions
│   │   └── App.jsx        # Main app component
│   ├── public/
│   └── package.json
│
├── server/                # Node.js backend
│   ├── src/
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Auth, validation middleware
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── socket/        # Socket.io handlers
│   │   └── server.js      # Entry point
│   ├── database/          # Database migrations
│   └── package.json
│
└── README.md
```

## Security Considerations

- **Passwords**: Hashed with Argon2 (memory-hard, resistant to GPU attacks)
- **JWT**: Short expiration (24h), stored in httpOnly cookies (production)
- **E2EE**: Signal Protocol ensures server cannot read messages
- **WebRTC**: DTLS-SRTP encrypts media, peer-to-peer reduces server exposure
- **CORS**: Restricted to known client origins
- **Rate Limiting**: Prevents brute force attacks (implement in production)
- **Input Validation**: All inputs sanitized and validated

## Development

### Code Quality

- ESLint configured for both client and server
- Prettier for consistent formatting
- Modular architecture with clear separation of concerns

### Testing

```bash
# Run tests (when implemented)
npm test --prefix client
npm test --prefix server
```

## Troubleshooting

### WebRTC Connection Issues

- Ensure STUN server is accessible
- For restrictive NATs, configure TURN server
- Check browser console for ICE candidate errors

### Encryption Errors

- Clear browser localStorage and re-register
- Verify both clients have exchanged keys
- Check server logs for key bundle errors

### Database Connection

- Verify DATABASE_URL is correct
- Ensure PostgreSQL is running
- Check firewall rules for remote databases

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [your-repo]/issues
- Documentation: [your-docs-url]

## 📚 Documentation

This project includes comprehensive documentation:

- **[INDEX.md](INDEX.md)** - Complete documentation index
- **[QUICK_START.md](QUICK_START.md)** - 5-minute setup guide
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Technical architecture
- **[SECURITY.md](SECURITY.md)** - Security and encryption details
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production deployment guide
- **[FEATURES.md](FEATURES.md)** - Complete feature documentation
- **[DIAGRAMS.md](DIAGRAMS.md)** - Visual architecture diagrams
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contribution guidelines
- **[CHANGELOG.md](CHANGELOG.md)** - Version history

## Roadmap

- [ ] File sharing with encryption
- [ ] Video calling
- [ ] Screen sharing
- [ ] Message reactions and threads
- [ ] User presence and typing indicators
- [ ] Push notifications
- [ ] Mobile apps (React Native)
- [ ] Message search
- [ ] User profiles and avatars
- [ ] Server/channel permissions
