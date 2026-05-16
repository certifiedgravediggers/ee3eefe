# Visual Architecture Diagrams

ASCII diagrams to help understand the system architecture.

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER                          │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    React Application                      │  │
│  │                                                           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │  │
│  │  │   Sidebar   │  │ ChannelView │  │  UserPanel  │     │  │
│  │  │  (Channels) │  │  (Messages) │  │   (Users)   │     │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘     │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │         Encryption Service (Signal)             │    │  │
│  │  │  • Generate keys locally                        │    │  │
│  │  │  • Encrypt messages before sending              │    │  │
│  │  │  • Decrypt messages after receiving             │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │         WebRTC Service (Voice)                  │    │  │
│  │  │  • Get microphone access                        │    │  │
│  │  │  • Create peer connections                      │    │  │
│  │  │  • Handle ICE candidates                        │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│                    ↕ HTTPS/WSS (TLS Encrypted)                 │
└─────────────────────────────────────────────────────────────────┘
                                    ↕
┌─────────────────────────────────────────────────────────────────┐
│                         SERVER (Node.js)                        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Express Server                         │  │
│  │                                                           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │  │
│  │  │  Auth API   │  │ Channel API │  │  Keys API   │     │  │
│  │  │  /api/auth  │  │/api/channels│  │  /api/keys  │     │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘     │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │         Socket.io Server                        │    │  │
│  │  │  • Real-time message delivery                   │    │  │
│  │  │  • WebRTC signaling                             │    │  │
│  │  │  • User presence tracking                       │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│                              ↕                                  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                PostgreSQL Database                        │  │
│  │                                                           │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │  │
│  │  │  Users   │  │ Channels │  │ Messages │  │  Keys  │  │  │
│  │  │ (hashed) │  │          │  │(encrypted)│ │(public)│  │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Message Flow (End-to-End Encryption)

```
┌──────────────┐                                    ┌──────────────┐
│   Sender     │                                    │  Recipient   │
│   (Alice)    │                                    │    (Bob)     │
└──────┬───────┘                                    └──────┬───────┘
       │                                                   │
       │ 1. Type message: "Hello Bob"                     │
       │                                                   │
       ▼                                                   │
┌─────────────────────────────────────┐                   │
│  Encryption Service (Client-side)   │                   │
│  • Check if session exists with Bob │                   │
│  • If not, fetch Bob's key bundle   │                   │
│  • Perform X3DH key exchange        │                   │
│  • Encrypt: "Hello Bob" → [cipher]  │                   │
└─────────────┬───────────────────────┘                   │
              │                                            │
              │ 2. Send encrypted message                 │
              │    { encryptedContent: "a8f3...",         │
              │      messageType: 1 }                     │
              │                                            │
              ▼                                            │
       ┌─────────────┐                                    │
       │   Server    │                                    │
       │  (Socket.io)│                                    │
       │             │                                    │
       │ 3. Store    │                                    │
       │ encrypted   │                                    │
       │ blob        │                                    │
       │ (cannot     │                                    │
       │  decrypt!)  │                                    │
       │             │                                    │
       │ 4. Broadcast│                                    │
       │ to channel  │                                    │
       └─────┬───────┘                                    │
             │                                             │
             │ 5. Forward encrypted message                │
             │    { encryptedContent: "a8f3...",          │
             │      messageType: 1 }                      │
             │                                             │
             └─────────────────────────────────────────────▶
                                                           │
                                                           ▼
                                    ┌─────────────────────────────────────┐
                                    │  Encryption Service (Client-side)   │
                                    │  • Receive encrypted message        │
                                    │  • Advance Double Ratchet           │
                                    │  • Derive message key               │
                                    │  • Decrypt: [cipher] → "Hello Bob"  │
                                    └─────────────────────────────────────┘
                                                           │
                                                           │ 6. Display
                                                           ▼
                                                    "Hello Bob" ✓
```

## Voice Call Flow (WebRTC)

```
┌──────────────┐                                    ┌──────────────┐
│   User A     │                                    │   User B     │
└──────┬───────┘                                    └──────┬───────┘
       │                                                   │
       │ 1. Click "Join Call"                             │
       │                                                   │
       ▼                                                   │
┌─────────────────────────┐                               │
│  Get Microphone Access  │                               │
│  navigator.mediaDevices │                               │
│  .getUserMedia()        │                               │
└─────────┬───────────────┘                               │
          │                                                │
          │ 2. Join call room                             │
          │    Socket: call:join                          │
          │                                                │
          ▼                                                │
   ┌─────────────┐                                        │
   │   Server    │                                        │
   │  (Signaling)│                                        │
   │             │                                        │
   │ 3. Notify   │                                        │
   │ other users │                                        │
   │             │                                        │
   │ call:user-  │                                        │
   │ joined      │                                        │
   └─────┬───────┘                                        │
         │                                                 │
         │ 4. User B joins                                │
         │                                                 │
         └─────────────────────────────────────────────────▶
                                                           │
                                                           ▼
                                                    ┌─────────────────────────┐
                                                    │  Get Microphone Access  │
                                                    │  navigator.mediaDevices │
                                                    │  .getUserMedia()        │
                                                    └─────────┬───────────────┘
                                                              │
         ┌────────────────────────────────────────────────────┘
         │
         │ 5. WebRTC Negotiation (via server signaling)
         │
         │    A → Server → B: SDP Offer
         │    B → Server → A: SDP Answer
         │    A ↔ Server ↔ B: ICE Candidates
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│              Direct P2P Connection Established              │
│                    (DTLS-SRTP Encrypted)                    │
│                                                             │
│   User A  ◄──────────── Audio Stream ────────────►  User B │
│                                                             │
│   • Encrypted with DTLS-SRTP                               │
│   • Direct peer-to-peer (no server)                        │
│   • Low latency (<50ms)                                    │
└─────────────────────────────────────────────────────────────┘
```

## Key Exchange Flow (X3DH)

```
┌──────────────┐                                    ┌──────────────┐
│   Alice      │                                    │     Bob      │
│  (Sender)    │                                    │ (Recipient)  │
└──────┬───────┘                                    └──────┬───────┘
       │                                                   │
       │                                                   │ Registration:
       │                                                   │ • Generate identity key
       │                                                   │ • Generate signed pre-key
       │                                                   │ • Generate 100 pre-keys
       │                                                   │
       │                                                   ▼
       │                                            ┌─────────────┐
       │                                            │   Server    │
       │                                            │             │
       │                                            │ Store Bob's │
       │                                            │ public keys │
       │                                            └─────────────┘
       │                                                   ▲
       │ 1. Request Bob's key bundle                      │
       │    GET /api/keys/bundle/bob                      │
       │                                                   │
       ├───────────────────────────────────────────────────┘
       │
       │ 2. Receive key bundle:
       │    • Identity key (IK_B)
       │    • Signed pre-key (SPK_B)
       │    • One-time pre-key (OPK_B)
       │
       ▼
┌─────────────────────────────────────┐
│  X3DH Key Agreement (Client-side)   │
│                                     │
│  Alice has:                         │
│  • Identity key (IK_A)              │
│  • Ephemeral key (EK_A)             │
│                                     │
│  Bob's public keys:                 │
│  • Identity key (IK_B)              │
│  • Signed pre-key (SPK_B)           │
│  • One-time pre-key (OPK_B)         │
│                                     │
│  Compute shared secret:             │
│  DH1 = DH(IK_A, SPK_B)             │
│  DH2 = DH(EK_A, IK_B)              │
│  DH3 = DH(EK_A, SPK_B)             │
│  DH4 = DH(EK_A, OPK_B)             │
│                                     │
│  SK = KDF(DH1 || DH2 || DH3 || DH4)│
│                                     │
│  ✓ Shared secret established!      │
└─────────────────────────────────────┘
       │
       │ 3. Initialize Double Ratchet
       │    with shared secret SK
       │
       ▼
┌─────────────────────────────────────┐
│     Double Ratchet Initialized      │
│                                     │
│  • Root key: RK = SK                │
│  • Chain key: CK = ...              │
│  • Message number: 0                │
│                                     │
│  Ready to encrypt messages!         │
└─────────────────────────────────────┘
```

## Double Ratchet (Message Encryption)

```
Message 1:
┌─────────────────────────────────────┐
│         Sending Chain               │
│                                     │
│  Chain Key (CK) ──┬──> Message Key │
│                   │                 │
│                   └──> Next CK      │
│                                     │
│  Encrypt("Hello") with Message Key  │
│  → Ciphertext 1                     │
└─────────────────────────────────────┘

Message 2:
┌─────────────────────────────────────┐
│         Sending Chain               │
│                                     │
│  Next CK ──────┬──> Message Key     │
│                │                    │
│                └──> Next CK         │
│                                     │
│  Encrypt("World") with Message Key  │
│  → Ciphertext 2                     │
└─────────────────────────────────────┘

Properties:
• Each message uses unique key
• Forward secrecy: Can't decrypt past messages
• Self-healing: Recovers from key compromise
• Out-of-order: Can decrypt messages in any order
```

## Database Schema

```
┌─────────────────────────────────────┐
│              Users                  │
├─────────────────────────────────────┤
│ id (UUID, PK)                       │
│ username (VARCHAR, UNIQUE)          │
│ email (VARCHAR, UNIQUE)             │
│ passwordHash (VARCHAR)              │ ← Argon2id hashed
│ identityKey (TEXT)                  │ ← Public key only
│ registrationId (INTEGER)            │
│ isOnline (BOOLEAN)                  │
│ lastSeen (TIMESTAMP)                │
│ createdAt, updatedAt                │
└─────────────────────────────────────┘
              │
              │ 1:N
              ▼
┌─────────────────────────────────────┐
│            Channels                 │
├─────────────────────────────────────┤
│ id (UUID, PK)                       │
│ name (VARCHAR)                      │
│ description (TEXT)                  │
│ serverId (UUID)                     │
│ isPrivate (BOOLEAN)                 │
│ createdBy (UUID, FK → Users)        │
│ createdAt, updatedAt                │
└─────────────────────────────────────┘
              │
              │ 1:N
              ▼
┌─────────────────────────────────────┐
│            Messages                 │
├─────────────────────────────────────┤
│ id (UUID, PK)                       │
│ channelId (UUID, FK → Channels)     │
│ senderId (UUID, FK → Users)         │
│ encryptedContent (TEXT)             │ ← Server can't decrypt
│ messageType (INTEGER)               │ ← 1 or 3
│ encryptedMetadata (TEXT)            │
│ timestamp (TIMESTAMP)               │
│ createdAt, updatedAt                │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│            PreKeys                  │
├─────────────────────────────────────┤
│ id (UUID, PK)                       │
│ userId (UUID, FK → Users)           │
│ keyId (INTEGER)                     │
│ publicKey (TEXT)                    │ ← Public key only
│ isUsed (BOOLEAN)                    │ ← One-time use
│ createdAt, updatedAt                │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│         SignedPreKeys               │
├─────────────────────────────────────┤
│ id (UUID, PK)                       │
│ userId (UUID, FK → Users)           │
│ keyId (INTEGER)                     │
│ publicKey (TEXT)                    │ ← Public key only
│ signature (TEXT)                    │ ← Signed by identity
│ createdAt, updatedAt                │
└─────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         PRODUCTION                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────┐
│           Vercel CDN                │
│                                     │
│  ┌───────────────────────────────┐ │
│  │   React Frontend (Static)     │ │
│  │   • HTML, CSS, JS             │ │
│  │   • Optimized bundles         │ │
│  │   • Global CDN                │ │
│  └───────────────────────────────┘ │
└─────────────────┬───────────────────┘
                  │
                  │ HTTPS/WSS
                  ▼
┌─────────────────────────────────────┐
│        Railway / Render             │
│                                     │
│  ┌───────────────────────────────┐ │
│  │   Node.js Backend             │ │
│  │   • Express API               │ │
│  │   • Socket.io server          │ │
│  │   • WebRTC signaling          │ │
│  └───────────────┬───────────────┘ │
│                  │                  │
│                  ▼                  │
│  ┌───────────────────────────────┐ │
│  │   PostgreSQL Database         │ │
│  │   • Encrypted messages        │ │
│  │   • User accounts             │ │
│  │   • Public keys               │ │
│  └───────────────────────────────┘ │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│      External Services              │
│                                     │
│  • STUN Server (Google)             │
│  • TURN Server (optional)           │
│  • DNS Provider                     │
│  • SSL Certificate (Let's Encrypt)  │
└─────────────────────────────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    Layer 4: Application                     │
│                                                             │
│  • End-to-End Encryption (Signal Protocol)                 │
│  • Client-side key generation                              │
│  • Forward secrecy                                         │
│  • Server cannot decrypt                                   │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Layer 3: Authentication                  │
│                                                             │
│  • JWT tokens (24h expiration)                             │
│  • Argon2id password hashing                               │
│  • Session management                                      │
│  • Input validation                                        │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Layer 2: Transport                       │
│                                                             │
│  • HTTPS (TLS 1.3)                                         │
│  • WSS (WebSocket Secure)                                  │
│  • DTLS-SRTP (WebRTC)                                      │
│  • Certificate validation                                  │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Layer 1: Network                         │
│                                                             │
│  • Firewall rules                                          │
│  • DDoS protection (hosting provider)                      │
│  • Rate limiting (future)                                  │
│  • IP filtering (future)                                   │
└─────────────────────────────────────────────────────────────┘
```

---

These diagrams provide a visual understanding of how the system works at different levels.
