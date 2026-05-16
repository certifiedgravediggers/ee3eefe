# Testing Guide

Comprehensive guide for testing the encrypted chat application.

## 🧪 Testing Overview

This guide covers:
- Manual testing procedures
- Automated testing (future)
- Security testing
- Performance testing
- User acceptance testing

## 🔧 Setup for Testing

### Prerequisites

```bash
# Install dependencies
npm install

# Setup environment
cp server/.env.example server/.env
cp client/.env.example client/.env

# Start application
npm run dev
```

### Test Accounts

Create at least 2 test accounts:

**Account 1:**
- Username: alice
- Password: testpass123

**Account 2:**
- Username: bob
- Password: testpass456

## ✅ Manual Testing Checklist

### 1. Authentication Tests

#### Registration
- [ ] Can register with valid username (3-30 chars, alphanumeric)
- [ ] Can register with valid password (8+ chars)
- [ ] Can register with optional email
- [ ] Cannot register with existing username
- [ ] Cannot register with invalid username (too short, special chars)
- [ ] Cannot register with weak password (<8 chars)
- [ ] Encryption keys generated successfully
- [ ] Redirected to chat after registration

#### Login
- [ ] Can login with correct credentials
- [ ] Cannot login with wrong password
- [ ] Cannot login with non-existent username
- [ ] Session persists after page refresh
- [ ] Redirected to chat after login

#### Logout
- [ ] Can logout successfully
- [ ] Redirected to login page
- [ ] Session cleared
- [ ] Cannot access chat after logout

### 2. Channel Tests

#### Channel Creation
- [ ] Can create channel with valid name
- [ ] Channel appears in sidebar
- [ ] Channel auto-selected after creation
- [ ] Cannot create channel with empty name
- [ ] Can add optional description

#### Channel Selection
- [ ] Can switch between channels
- [ ] Messages load for selected channel
- [ ] Channel name displayed in header
- [ ] Previous channel deselected

#### Channel Deletion
- [ ] Creator can delete own channel
- [ ] Non-creator cannot delete channel
- [ ] Confirmation before deletion (future)
- [ ] Channel removed from sidebar

### 3. Messaging Tests

#### Sending Messages
- [ ] Can send text message
- [ ] Message appears immediately
- [ ] Message encrypted before sending
- [ ] Cannot send empty message
- [ ] Long messages handled correctly
- [ ] Special characters handled correctly

#### Receiving Messages
- [ ] Receive messages in real-time
- [ ] Messages decrypted correctly
- [ ] Sender name displayed
- [ ] Timestamp displayed
- [ ] Messages ordered chronologically

#### Message History
- [ ] Previous messages load on channel open
- [ ] Messages persist after page refresh
- [ ] Pagination works (if implemented)
- [ ] Encrypted messages stored in database

#### Message Display
- [ ] Own messages aligned right
- [ ] Other messages aligned left
- [ ] User avatars displayed
- [ ] Timestamps formatted correctly
- [ ] Long messages wrap correctly

### 4. Encryption Tests

#### Key Generation
- [ ] Identity keys generated on registration
- [ ] Pre-keys generated (100 keys)
- [ ] Signed pre-key generated
- [ ] Keys stored locally
- [ ] Public keys uploaded to server

#### Key Exchange
- [ ] X3DH performed on first message
- [ ] Key bundle fetched from server
- [ ] Session established successfully
- [ ] Subsequent messages use existing session

#### Message Encryption
- [ ] Messages encrypted before sending
- [ ] Server cannot decrypt messages
- [ ] Each message uses unique key
- [ ] Encryption errors handled gracefully

#### Message Decryption
- [ ] Messages decrypted on receipt
- [ ] Decryption errors shown to user
- [ ] Failed decryption doesn't crash app
- [ ] Can decrypt out-of-order messages

### 5. Voice Call Tests

#### Joining Calls
- [ ] Can join voice call
- [ ] Microphone permission requested
- [ ] Local audio stream acquired
- [ ] "In Call" status displayed
- [ ] Join button changes to controls

#### Call Functionality
- [ ] Can hear other participants
- [ ] Others can hear you
- [ ] Audio quality is good
- [ ] Low latency (<100ms)
- [ ] Multiple participants supported

#### Call Controls
- [ ] Can mute microphone
- [ ] Mute status displayed
- [ ] Can unmute microphone
- [ ] Can disconnect from call
- [ ] Controls responsive

#### Call Signaling
- [ ] WebRTC offer/answer exchanged
- [ ] ICE candidates exchanged
- [ ] Peer connection established
- [ ] Direct P2P connection (not through server)

#### Call Edge Cases
- [ ] Handles microphone access denied
- [ ] Handles network disconnection
- [ ] Handles peer disconnection
- [ ] Reconnects after temporary failure

### 6. User Presence Tests

#### Online Status
- [ ] User shown as online after login
- [ ] User shown as offline after logout
- [ ] Status updates in real-time
- [ ] Green indicator for online users
- [ ] Gray indicator for offline users

#### Last Seen
- [ ] Last seen timestamp updated
- [ ] Displayed for offline users
- [ ] Formatted correctly (relative time)

#### User List
- [ ] All users displayed
- [ ] Online users highlighted
- [ ] User avatars shown (initials)
- [ ] Current user marked as "you"

### 7. UI/UX Tests

#### Layout
- [ ] Three-column layout displayed
- [ ] Columns properly sized
- [ ] Responsive to window resize
- [ ] No horizontal scrolling

#### Theme
- [ ] Dark midnight theme applied
- [ ] Colors consistent throughout
- [ ] High contrast for readability
- [ ] Rounded corners on all elements

#### Interactions
- [ ] Buttons respond to clicks
- [ ] Hover states work
- [ ] Focus states visible
- [ ] Smooth transitions

#### Loading States
- [ ] Loading spinner during operations
- [ ] Loading messages displayed
- [ ] No blank screens
- [ ] Graceful error messages

#### Accessibility
- [ ] Keyboard navigation works
- [ ] Tab order logical
- [ ] Focus visible
- [ ] Color contrast sufficient

### 8. Error Handling Tests

#### Network Errors
- [ ] Handles server disconnection
- [ ] Shows connection status
- [ ] Reconnects automatically
- [ ] Queues messages during disconnect (future)

#### Validation Errors
- [ ] Shows validation errors
- [ ] Error messages clear
- [ ] Form fields highlighted
- [ ] Can correct and resubmit

#### Encryption Errors
- [ ] Handles key generation failure
- [ ] Handles decryption failure
- [ ] Shows user-friendly messages
- [ ] Doesn't expose technical details

#### API Errors
- [ ] Handles 401 (unauthorized)
- [ ] Handles 404 (not found)
- [ ] Handles 500 (server error)
- [ ] Shows appropriate messages

## 🔐 Security Testing

### Authentication Security

```bash
# Test JWT expiration
# 1. Login
# 2. Wait 24 hours
# 3. Try to access API
# Expected: 401 Unauthorized

# Test password hashing
# 1. Register user
# 2. Check database
# Expected: Password is hashed (not plaintext)
```

### Encryption Security

```bash
# Test message encryption
# 1. Send message
# 2. Check database
# Expected: Message content is encrypted blob

# Test key storage
# 1. Register user
# 2. Check database
# Expected: Only public keys stored

# Test session isolation
# 1. Login as User A
# 2. Open incognito as User B
# 3. Send messages
# Expected: Each user has separate session
```

### Transport Security

```bash
# Test HTTPS (production)
# 1. Access site
# 2. Check browser security indicator
# Expected: Valid SSL certificate

# Test WebSocket security
# 1. Open browser dev tools
# 2. Check network tab
# Expected: WSS (not WS) connections
```

## ⚡ Performance Testing

### Message Latency

```bash
# Test message delivery time
# 1. Send message
# 2. Measure time to appear
# Expected: <100ms on local network

# Test encryption overhead
# 1. Send 100 messages
# 2. Measure average time
# Expected: <10ms encryption per message
```

### Voice Call Quality

```bash
# Test voice latency
# 1. Join call with 2 users
# 2. Measure audio delay
# Expected: <50ms latency

# Test audio quality
# 1. Join call
# 2. Listen to audio
# Expected: Clear, no distortion
```

### Database Performance

```bash
# Test message loading
# 1. Create channel with 1000 messages
# 2. Open channel
# 3. Measure load time
# Expected: <1s to load 50 messages

# Test concurrent users
# 1. Simulate 100 concurrent users
# 2. Monitor server performance
# Expected: <100ms response time
```

## 🧑‍🤝‍🧑 Multi-User Testing

### Two-User Scenarios

**Setup:**
1. Open browser window (User A)
2. Open incognito window (User B)
3. Login with different accounts

**Tests:**
- [ ] User A sends message, User B receives
- [ ] User B sends message, User A receives
- [ ] Both users can see each other online
- [ ] Both users can join same voice call
- [ ] Both users can hear each other

### Multi-User Scenarios

**Setup:**
1. Open 3+ browser windows
2. Login with different accounts
3. Join same channel

**Tests:**
- [ ] All users receive messages
- [ ] All users see each other online
- [ ] All users can join voice call
- [ ] All users can hear each other
- [ ] User leaving doesn't affect others

## 🌐 Browser Compatibility

Test on multiple browsers:

### Chrome
- [ ] All features work
- [ ] WebRTC works
- [ ] No console errors

### Firefox
- [ ] All features work
- [ ] WebRTC works
- [ ] No console errors

### Safari
- [ ] All features work
- [ ] WebRTC works
- [ ] No console errors

### Edge
- [ ] All features work
- [ ] WebRTC works
- [ ] No console errors

## 📱 Device Testing

### Desktop
- [ ] Windows 10/11
- [ ] macOS
- [ ] Linux

### Tablet
- [ ] iPad
- [ ] Android tablet

### Mobile (future)
- [ ] iPhone
- [ ] Android phone

## 🔄 Regression Testing

After each change, verify:

- [ ] Existing features still work
- [ ] No new console errors
- [ ] No performance degradation
- [ ] No security regressions
- [ ] Documentation updated

## 🤖 Automated Testing (Future)

### Unit Tests

```javascript
// Example: Encryption service tests
describe('EncryptionService', () => {
  it('should generate keys', async () => {
    const keys = await encryptionService.initialize('user1');
    expect(keys).toHaveProperty('identityKey');
    expect(keys).toHaveProperty('registrationId');
  });

  it('should encrypt message', async () => {
    const encrypted = await encryptionService.encryptMessage(
      'user2',
      'Hello'
    );
    expect(encrypted).toHaveProperty('body');
    expect(encrypted).toHaveProperty('type');
  });
});
```

### Integration Tests

```javascript
// Example: API tests
describe('Auth API', () => {
  it('should register user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        password: 'testpass123',
        identityKey: 'key...',
        registrationId: 12345
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
  });
});
```

### E2E Tests

```javascript
// Example: Playwright tests
test('user can send message', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.fill('[name=username]', 'alice');
  await page.fill('[name=password]', 'testpass123');
  await page.click('button[type=submit]');
  
  await page.fill('[placeholder*=Message]', 'Hello Bob');
  await page.press('[placeholder*=Message]', 'Enter');
  
  await expect(page.locator('text=Hello Bob')).toBeVisible();
});
```

## 📊 Test Coverage Goals

- Unit tests: 80%+
- Integration tests: 70%+
- E2E tests: Critical paths
- Manual tests: All features

## 🐛 Bug Reporting

When you find a bug:

1. **Check if already reported**
2. **Create detailed report:**
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots/videos
   - Browser/OS info
   - Console errors

3. **Label appropriately:**
   - bug
   - security (if security-related)
   - priority (high/medium/low)

## ✅ Pre-Release Checklist

Before releasing:

- [ ] All manual tests pass
- [ ] All automated tests pass
- [ ] Security tests pass
- [ ] Performance acceptable
- [ ] Browser compatibility verified
- [ ] Documentation updated
- [ ] Changelog updated
- [ ] No known critical bugs

## 📝 Test Reports

Document test results:

```markdown
## Test Report - v1.0.0

**Date:** 2024-01-01
**Tester:** Your Name
**Environment:** Development

### Summary
- Total Tests: 100
- Passed: 95
- Failed: 5
- Skipped: 0

### Failed Tests
1. Voice call on Safari - WebRTC not supported
2. Message pagination - Not implemented yet
3. ...

### Notes
- All critical features working
- Minor UI issues on mobile
- Performance acceptable
```

---

**Last Updated:** 2024-01-01
**Version:** 1.0.0

For questions about testing, see CONTRIBUTING.md or open an issue.
