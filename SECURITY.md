# Security Policy

## Encryption Architecture

This application implements end-to-end encryption using the Signal Protocol, ensuring that:

1. **Server Cannot Read Messages**: All message content is encrypted on the client before transmission
2. **Forward Secrecy**: Compromising one message key doesn't expose past messages
3. **Self-Healing**: The protocol recovers from key compromise
4. **Authenticated Encryption**: Messages are both encrypted and authenticated

## Encryption Flow

### Key Generation (Registration)

1. **Identity Key Pair**: Long-term key pair generated using Curve25519
2. **Signed Pre-Key**: Medium-term key signed by identity key
3. **One-Time Pre-Keys**: 100 ephemeral keys for initial key exchange

```
Client                          Server
------                          ------
Generate keys locally
  ├─ Identity key pair
  ├─ Signed pre-key
  └─ 100 one-time pre-keys
                    ────────────>
                    Upload public keys
                                Store public keys only
```

### Initial Message (X3DH Key Exchange)

1. Sender fetches recipient's key bundle from server
2. Sender performs X3DH key agreement
3. Sender derives shared secret
4. Sender encrypts message with derived key
5. Message sent as PreKeyWhisperMessage

```
Sender                          Server                          Recipient
------                          ------                          ---------
Request key bundle
                    ────────────>
                                Fetch recipient's keys
                    <────────────
                                Return key bundle
Perform X3DH
Derive shared secret
Encrypt message
Send PreKeyWhisperMessage
                    ────────────>
                                Forward encrypted message
                                                    ────────────>
                                                    Perform X3DH
                                                    Derive shared secret
                                                    Decrypt message
```

### Subsequent Messages (Double Ratchet)

1. Each message uses a unique key from the ratchet
2. Keys are derived using HMAC-based key derivation
3. Ratchet advances with each message
4. Messages sent as WhisperMessage

```
Sender                                                          Recipient
------                                                          ---------
Advance ratchet
Derive message key
Encrypt with message key
Send WhisperMessage ─────────────────────────────────────────> Advance ratchet
                                                                Derive message key
                                                                Decrypt message
```

## Security Features

### Authentication

- **Password Hashing**: Argon2id with high memory cost (64MB)
- **JWT Tokens**: 24-hour expiration, signed with HS256
- **Session Management**: Tokens stored in localStorage (consider httpOnly cookies for production)

### Transport Security

- **HTTPS**: All HTTP traffic encrypted with TLS
- **WSS**: WebSocket connections encrypted with TLS
- **DTLS-SRTP**: WebRTC media streams encrypted

### Input Validation

- All user inputs validated and sanitized
- SQL injection prevented by Sequelize ORM
- XSS prevented by React's automatic escaping

### Rate Limiting

Recommended for production (not implemented in base code):

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## Known Limitations

### Current Implementation

1. **Group Messaging**: Current implementation encrypts for sender only (demo)
   - **Production Fix**: Encrypt message separately for each recipient
   - **Alternative**: Use server-side encryption with client-side key management

2. **Key Rotation**: Signed pre-keys not automatically rotated
   - **Production Fix**: Implement automatic rotation every 30 days

3. **Session Storage**: Keys stored in memory (lost on page refresh)
   - **Production Fix**: Use IndexedDB for persistent storage

4. **Trust on First Use (TOFU)**: Identity keys trusted on first contact
   - **Production Fix**: Implement key fingerprint verification UI

5. **No Message Authentication**: Messages not signed
   - **Production Fix**: Implement message signatures

### WebRTC Security

1. **STUN Server**: Uses public Google STUN server
   - **Production Fix**: Deploy private STUN/TURN servers

2. **Peer Discovery**: Signaling server sees connection metadata
   - **Limitation**: Inherent to WebRTC architecture

## Threat Model

### Protected Against

✅ **Passive Server Compromise**: Server cannot read message content
✅ **Network Eavesdropping**: All traffic encrypted with TLS
✅ **Man-in-the-Middle**: Certificate pinning (browser-enforced)
✅ **Replay Attacks**: Message counters prevent replay
✅ **Password Cracking**: Argon2 makes brute force impractical

### Not Protected Against

❌ **Client Compromise**: Malware on user's device can read messages
❌ **Endpoint Security**: XSS or malicious browser extensions
❌ **Metadata Analysis**: Server sees who talks to whom and when
❌ **Denial of Service**: No DDoS protection implemented
❌ **Social Engineering**: Users can be tricked into revealing information

## Security Best Practices

### For Developers

1. **Keep Dependencies Updated**
   ```bash
   npm audit
   npm update
   ```

2. **Use Environment Variables**
   - Never commit secrets to git
   - Rotate JWT secrets regularly
   - Use different secrets for dev/prod

3. **Enable Security Headers**
   ```javascript
   app.use(helmet({
     contentSecurityPolicy: {
       directives: {
         defaultSrc: ["'self'"],
         styleSrc: ["'self'", "'unsafe-inline'"],
         scriptSrc: ["'self'"],
         imgSrc: ["'self'", "data:", "https:"],
       },
     },
   }));
   ```

4. **Implement Rate Limiting**
   - Prevent brute force attacks
   - Limit API requests per user
   - Throttle failed login attempts

5. **Add Request Logging**
   - Log authentication attempts
   - Monitor for suspicious patterns
   - Set up alerts for anomalies

### For Users

1. **Use Strong Passwords**
   - Minimum 12 characters
   - Mix of letters, numbers, symbols
   - Unique per service

2. **Verify Contacts**
   - Compare key fingerprints out-of-band
   - Be suspicious of key changes

3. **Keep Software Updated**
   - Update browser regularly
   - Enable automatic updates
   - Use latest app version

4. **Secure Your Device**
   - Use full-disk encryption
   - Enable screen lock
   - Install antivirus software

## Reporting Security Issues

**DO NOT** open public GitHub issues for security vulnerabilities.

Instead, please email security concerns to: [your-security-email]

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

We will respond within 48 hours and work with you to address the issue.

## Security Audit Checklist

Before deploying to production:

- [ ] All dependencies updated and audited
- [ ] Environment variables properly configured
- [ ] HTTPS enabled and enforced
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection testing passed
- [ ] XSS testing passed
- [ ] CSRF protection enabled
- [ ] Security headers configured
- [ ] Logging and monitoring enabled
- [ ] Backup and recovery tested
- [ ] Incident response plan documented
- [ ] Third-party security audit completed (recommended)

## Compliance Considerations

### GDPR (EU)

- Users can delete their accounts
- Data minimization (only essential data collected)
- Encryption at rest and in transit
- Right to data portability (export feature needed)

### CCPA (California)

- Privacy policy required
- Opt-out mechanism for data sale (N/A - no data sold)
- Data deletion on request

### HIPAA (Healthcare)

- **NOT COMPLIANT** without additional controls
- Requires Business Associate Agreement
- Needs audit logging and access controls
- Requires data backup and disaster recovery

## Cryptographic Primitives

### Signal Protocol

- **Key Agreement**: X3DH (Extended Triple Diffie-Hellman)
- **Ratcheting**: Double Ratchet Algorithm
- **Encryption**: AES-256-CBC
- **Authentication**: HMAC-SHA256
- **Key Derivation**: HKDF

### Password Hashing

- **Algorithm**: Argon2id
- **Memory Cost**: 64 MB
- **Time Cost**: 3 iterations
- **Parallelism**: 4 threads

### JWT

- **Algorithm**: HS256 (HMAC-SHA256)
- **Key Size**: 256 bits minimum
- **Expiration**: 24 hours

## References

- [Signal Protocol Specification](https://signal.org/docs/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [WebRTC Security](https://webrtc-security.github.io/)
- [Argon2 RFC](https://tools.ietf.org/html/rfc9106)

## Version History

- **v1.0.0** (2024): Initial release with Signal Protocol E2EE
