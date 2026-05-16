# Architecture Documentation

## System Overview

The Encrypted Chat Application is a full-stack web application that provides end-to-end encrypted messaging and voice calling capabilities. The architecture follows a client-server model with peer-to-peer connections for voice calls.

```
┌─────────────────────────────────────────────────────────────┐
│                         Client (Browser)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   React UI   │  │  Encryption  │  │   WebRTC     │      │
│  │              │  │   (Signal)   │  │   (Voice)    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                  │               │
│         └─────────────────┴──────────────────┘               │
│                           │                                  │
└───────────────────────────┼──────────────────────────────────┘
                            │
                    HTTPS/WSS (TLS)
                            │
┌───────────────────────────┼──────────────────────────────────┐
│                           │                                  │
│  ┌────────────────────────▼───────────────────────────┐     │
│  │              Node.js Server                        │     │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐        │     │
│  │  │   REST   │  │ Socket.io│  │  WebRTC  │        │     │
│  │  │   API    │  │          │  │ Signaling│        │     │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘        │     │
│  │       │             │             │               │     │
│  │       └─────────────┴─────────────┘               │     │
│  │                     │                             │     │
│  └─────────────────────┼─────────────────────────────┘     │
│                        │                                    │
│  ┌─────────────────────▼─────────────────────────────┐     │
│  │           PostgreSQL Database                     │     │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐       │     │
│  │  │  Users   │  │ Messages │  │   Keys   │       │     │
│  │  │ (hashed) │  │(encrypted)│ │ (public) │       │     │
│  │  └──────────┘  └──────────┘  └──────────┘       │     │
│  └───────────────────────────────────────────────────┘     │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              Peer-to-Peer Voice Connection                  │
│                                                             │
│  Client A  ◄────────── DTLS-SRTP ──────────►  Client B    │
│  (WebRTC)              (encrypted)             (WebRTC)     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend (Client)

```
client/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Sidebar.jsx      # Channel list
│   │   ├── ChannelView.jsx  # Message display and input
│   │   ├── UserPanel.jsx    # User list and voice controls
│   │   └── Message.jsx      # Individual message component
│   │
│   ├── pages/               # Page-level components
│   │   ├── Login.jsx        # Login page
│   │   ├── Register.jsx     # Registration page
│   │   └── Chat.jsx         # Main chat interface
│   │
│   ├── contexts/            # React Context providers
│   │   ├── AuthContext.jsx  # Authentication state
│   │   └── SocketContext.jsx# WebSocket connection
│   │
│   ├── services/            # Business logic
│   │   ├── api.js           # HTTP API client
│   │   ├── encryption.js    # Signal Protocol implementation
│   │   ├── webrtc.js        # WebRTC voice calling
│   │   └── signalStore.js   # Cryptographic key storage
│   │
│   ├── utils/               # Utility functions
│   │   └── date.js          # Date formatting
│   │
│   ├── App.jsx              # Root component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
│
└── public/                  # Static assets
```

### Backend (Server)

```
server/
├── src/
│   ├── models/              # Database models (Sequelize)
│   │   ├── User.js          # User accounts
│   │   ├── Channel.js       # Chat channels
│   │   ├── Message.js       # Encrypted messages
│   │   ├── PreKey.js        # One-time pre-keys
│   │   └── SignedPreKey.js  # Signed pre-keys
│   │
│   ├── routes/              # API endpoints
│   │   ├── auth.js          # Authentication (login, register)
│   │   ├── channels.js      # Channel management
│   │   ├── messages.js      # Message retrieval
│   │   └── keys.js          # Key bundle exchange
│   │
│   ├── middleware/          # Express middleware
│   │   └── auth.js          # JWT authentication
│   │
│   ├── socket/              # Socket.io handlers
│   │   └── index.js         # Real-time events
│   │
│   └── server.js            # Application entry point
│
└── database/                # Database migrations (future)
```

## Data Flow

### User Registration

```
1. Client generates encryption keys locally
   ├─ Identity key pair (Curve25519)
   ├─ Signed pre-key
   └─ 100 one-time pre-keys

2. Client sends registration request
   POST /api/auth/register
   {
     username, password,
     identityKey (public),
     registrationId
   }

3. Server hashes password (Argon2id)
   └─ Stores user with public identity key

4. Client uploads pre-keys
   POST /api/keys/prekeys
   POST /api/keys/signed-prekey

5. Server stores public keys
   └─ Private keys never leave client

6. Server returns JWT token
   └─ Client stores token for authentication
```

### Sending a Message

```
1. User types message in UI
   └─ Plain text in input field

2. Client checks for session with recipient
   ├─ If no session: fetch key bundle
   │  GET /api/keys/bundle/:userId
   │  └─ Perform X3DH key exchange
   └─ If session exists: use existing keys

3. Client encrypts message
   ├─ Advance Double Ratchet
   ├─ Derive message key
   └─ Encrypt with AES-256-CBC

4. Client sends encrypted message
   Socket.io: message:send
   {
     channelId,
     encryptedContent (base64),
     messageType (1 or 3)
   }

5. Server stores encrypted message
   └─ Cannot decrypt content

6. Server broadcasts to channel
   └─ All clients receive encrypted message

7. Recipients decrypt locally
   ├─ Advance their ratchet
   ├─ Derive message key
   └─ Decrypt and display
```

### Voice Calling

```
1. User clicks "Join Call"
   └─ Request microphone access

2. Client gets local audio stream
   navigator.mediaDevices.getUserMedia()

3. Client joins call room
   Socket.io: call:join { channelId }

4. Server notifies other participants
   Socket.io: call:user-joined

5. WebRTC peer connection setup
   ├─ Create RTCPeerConnection
   ├─ Add local audio track
   └─ Exchange ICE candidates

6. Signaling via Socket.io
   ├─ call:offer (SDP offer)
   ├─ call:answer (SDP answer)
   └─ call:ice-candidate (ICE)

7. Direct peer-to-peer connection
   └─ Audio streams via DTLS-SRTP

8. User leaves call
   ├─ Stop local stream
   ├─ Close peer connections
   └─ Notify server
```

## Database Schema

### Users Table

```sql
CREATE TABLE Users (
  id UUID PRIMARY KEY,
  username VARCHAR(30) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  passwordHash VARCHAR(255) NOT NULL,
  identityKey TEXT,              -- Public identity key
  registrationId INTEGER,
  isOnline BOOLEAN DEFAULT false,
  lastSeen TIMESTAMP,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

### Channels Table

```sql
CREATE TABLE Channels (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  serverId UUID,                 -- Optional grouping
  isPrivate BOOLEAN DEFAULT false,
  createdBy UUID REFERENCES Users(id),
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

### Messages Table

```sql
CREATE TABLE Messages (
  id UUID PRIMARY KEY,
  channelId UUID REFERENCES Channels(id),
  senderId UUID REFERENCES Users(id),
  encryptedContent TEXT NOT NULL,  -- Base64 ciphertext
  messageType INTEGER NOT NULL,    -- 1 or 3
  encryptedMetadata TEXT,
  timestamp TIMESTAMP NOT NULL,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

CREATE INDEX idx_messages_channel_time 
  ON Messages(channelId, timestamp);
```

### PreKeys Table

```sql
CREATE TABLE PreKeys (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES Users(id),
  keyId INTEGER NOT NULL,
  publicKey TEXT NOT NULL,         -- Base64 public key
  isUsed BOOLEAN DEFAULT false,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP,
  UNIQUE(userId, keyId)
);

CREATE INDEX idx_prekeys_unused 
  ON PreKeys(userId, isUsed);
```

### SignedPreKeys Table

```sql
CREATE TABLE SignedPreKeys (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES Users(id),
  keyId INTEGER NOT NULL,
  publicKey TEXT NOT NULL,         -- Base64 public key
  signature TEXT NOT NULL,         -- Signature from identity key
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP,
  UNIQUE(userId, keyId)
);
```

## API Endpoints

### Authentication

```
POST   /api/auth/register    Register new user
POST   /api/auth/login       Authenticate user
GET    /api/auth/me          Get current user
GET    /api/auth/users       List all users
```

### Channels

```
GET    /api/channels         List all channels
POST   /api/channels         Create channel
GET    /api/channels/:id     Get channel details
DELETE /api/channels/:id     Delete channel
```

### Messages

```
GET    /api/messages/:channelId    Get channel messages
POST   /api/messages/:channelId    Send message (HTTP)
DELETE /api/messages/:id           Delete message
```

### Keys

```
POST   /api/keys/prekeys           Upload pre-keys
POST   /api/keys/signed-prekey     Upload signed pre-key
GET    /api/keys/bundle/:userId    Get user's key bundle
GET    /api/keys/prekeys/count     Get unused pre-key count
```

## Socket.io Events

### Client → Server

```
channel:join              Join a channel room
channel:leave             Leave a channel room
message:send              Send encrypted message
typing:start              Start typing indicator
typing:stop               Stop typing indicator
call:join                 Join voice call
call:leave                Leave voice call
call:offer                WebRTC offer
call:answer               WebRTC answer
call:ice-candidate        ICE candidate
```

### Server → Client

```
channel:joined            Confirmation of join
message:new               New message in channel
typing:user               User typing status
user:status               User online/offline
call:user-joined          User joined call
call:user-left            User left call
call:offer                WebRTC offer from peer
call:answer               WebRTC answer from peer
call:ice-candidate        ICE candidate from peer
error                     Error message
```

## Security Layers

### Layer 1: Transport Security (TLS)

- All HTTP/WebSocket traffic encrypted
- Prevents network eavesdropping
- Certificate-based authentication

### Layer 2: Application Security

- JWT authentication for API access
- Argon2id password hashing
- Input validation and sanitization
- SQL injection prevention (ORM)
- XSS prevention (React escaping)

### Layer 3: End-to-End Encryption

- Signal Protocol (X3DH + Double Ratchet)
- Client-side key generation
- Server never sees plaintext
- Forward secrecy
- Self-healing

### Layer 4: Media Encryption

- DTLS-SRTP for WebRTC
- Peer-to-peer connections
- Encrypted audio streams

## Scalability Considerations

### Horizontal Scaling

**Current Limitations:**
- In-memory session storage
- Single server Socket.io

**Solutions:**
- Redis for session storage
- Socket.io Redis adapter for multi-server
- Load balancer with sticky sessions

### Database Optimization

**Current:**
- Basic indexes on foreign keys
- Sequential queries

**Improvements:**
- Add composite indexes
- Implement connection pooling
- Use read replicas
- Cache frequently accessed data

### WebRTC Scaling

**Current:**
- Peer-to-peer only
- Limited to small groups

**Solutions:**
- Selective Forwarding Unit (SFU)
- Media server (Janus, Mediasoup)
- TURN server for NAT traversal

## Monitoring and Observability

### Recommended Tools

- **Application Monitoring**: New Relic, Datadog
- **Error Tracking**: Sentry
- **Logging**: Winston, Papertrail
- **Metrics**: Prometheus + Grafana
- **Uptime**: Pingdom, UptimeRobot

### Key Metrics

- API response times
- WebSocket connection count
- Message throughput
- Encryption/decryption time
- Database query performance
- Error rates
- User online count
- Active voice calls

## Deployment Architecture

### Development

```
localhost:5173 (Vite dev server)
     ↓
localhost:3001 (Node.js server)
     ↓
localhost:5432 (PostgreSQL)
```

### Production

```
Vercel CDN (Frontend)
     ↓
Railway/Render (Backend)
     ↓
Managed PostgreSQL
```

## Future Enhancements

### Short Term
- Persistent key storage (IndexedDB)
- Message search
- File sharing
- User profiles

### Medium Term
- Video calling
- Screen sharing
- Mobile apps
- Push notifications

### Long Term
- Federation (multiple servers)
- Blockchain-based identity
- Quantum-resistant encryption
- Decentralized architecture
