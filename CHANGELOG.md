# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-01

### Added

#### Core Features
- End-to-end encryption using Signal Protocol (X3DH + Double Ratchet)
- Real-time messaging with Socket.io
- Peer-to-peer voice calling with WebRTC
- User authentication with JWT
- Channel-based chat organization
- User presence indicators (online/offline)
- Typing indicators
- Message history with encrypted storage

#### Security
- Argon2id password hashing
- Client-side key generation
- Forward secrecy for all messages
- DTLS-SRTP for voice encryption
- Secure session management

#### UI/UX
- Dark midnight theme with rounded corners
- Three-column Discord-like layout
- macOS-style window chrome
- Responsive design
- Real-time connection status
- Voice call controls (mute, disconnect)
- User list with online status
- Channel creation and management

#### Developer Experience
- Comprehensive documentation
- Environment variable configuration
- Development and production modes
- Deployment guides for Vercel, Railway, Render, Heroku
- Security audit checklist
- Contributing guidelines

### Technical Stack
- **Frontend**: React 18, Tailwind CSS, Socket.io-client, WebRTC
- **Backend**: Node.js, Express, Socket.io, Sequelize
- **Database**: PostgreSQL (with SQLite support for development)
- **Encryption**: libsignal-protocol-typescript
- **Deployment**: Vercel (frontend), Railway/Render (backend)

### Known Issues
- Group messaging encrypts for sender only (demo limitation)
- Keys stored in memory (lost on page refresh)
- No automatic key rotation
- Trust on first use (no key verification UI)

### Security Notes
- Server cannot decrypt message content
- All traffic encrypted with TLS
- WebRTC media encrypted with DTLS-SRTP
- Passwords hashed with Argon2id

## [Unreleased]

### Planned Features
- File sharing with encryption
- Video calling
- Screen sharing
- Message search
- User profiles and avatars
- Message reactions and threads
- Push notifications
- Mobile apps (React Native)
- Message formatting (markdown)
- Read receipts
- Key fingerprint verification
- Persistent key storage (IndexedDB)
- Automatic key rotation
- Group encryption (encrypt for each recipient)

### Planned Improvements
- Rate limiting
- Request logging
- Error monitoring
- Performance optimization
- Database indexing
- Connection pooling
- CDN integration
- Progressive Web App (PWA)
- Offline support
- Message queuing
- Retry logic

### Planned Security Enhancements
- Key rotation automation
- Identity verification UI
- Message signatures
- Private STUN/TURN servers
- Security headers
- CSRF protection
- Content Security Policy
- Audit logging
- Intrusion detection
