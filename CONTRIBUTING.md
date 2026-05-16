# Contributing to Encrypted Chat

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, browser, Node version)

### Suggesting Features

1. Check if the feature has been suggested
2. Create a new issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Potential implementation approach
   - Any security implications

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/encrypted-chat.git
   cd encrypted-chat
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the code style guidelines
   - Add tests if applicable
   - Update documentation
   - Ensure all tests pass

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

   Use conventional commits:
   - `feat:` new feature
   - `fix:` bug fix
   - `docs:` documentation changes
   - `style:` formatting changes
   - `refactor:` code refactoring
   - `test:` adding tests
   - `chore:` maintenance tasks

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Provide a clear description
   - Reference related issues
   - Explain your changes
   - Add screenshots for UI changes

## Development Setup

See README.md for detailed setup instructions.

Quick start:
```bash
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
# Edit .env files with your configuration
npm run dev
```

## Code Style

### JavaScript/React

- Use ES6+ features
- Prefer functional components and hooks
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### File Organization

```
client/src/
├── components/     # Reusable UI components
├── pages/          # Page components
├── contexts/       # React contexts
├── services/       # API and business logic
├── hooks/          # Custom React hooks
└── utils/          # Utility functions

server/src/
├── controllers/    # Request handlers
├── models/         # Database models
├── routes/         # API routes
├── middleware/     # Express middleware
├── services/       # Business logic
└── socket/         # Socket.io handlers
```

### Naming Conventions

- **Components**: PascalCase (e.g., `UserPanel.jsx`)
- **Files**: camelCase (e.g., `encryption.js`)
- **Functions**: camelCase (e.g., `encryptMessage`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_URL`)
- **CSS Classes**: kebab-case (e.g., `user-panel`)

## Testing

### Running Tests

```bash
# Client tests
npm test --prefix client

# Server tests
npm test --prefix server

# All tests
npm test
```

### Writing Tests

- Test critical functionality
- Test edge cases
- Test error handling
- Mock external dependencies

Example:
```javascript
describe('encryptMessage', () => {
  it('should encrypt a message', async () => {
    const plaintext = 'Hello, World!';
    const encrypted = await encryptMessage(userId, plaintext);
    expect(encrypted).toHaveProperty('body');
    expect(encrypted).toHaveProperty('type');
  });

  it('should throw error for invalid user', async () => {
    await expect(encryptMessage(null, 'test')).rejects.toThrow();
  });
});
```

## Security Considerations

When contributing, keep security in mind:

1. **Never commit secrets**
   - Use environment variables
   - Add sensitive files to .gitignore

2. **Validate all inputs**
   - Sanitize user input
   - Use parameterized queries
   - Validate on both client and server

3. **Handle errors securely**
   - Don't expose sensitive information in errors
   - Log errors server-side
   - Show generic messages to users

4. **Review dependencies**
   - Check for known vulnerabilities
   - Keep dependencies updated
   - Use `npm audit`

## Documentation

Update documentation when:
- Adding new features
- Changing APIs
- Modifying configuration
- Fixing bugs that affect usage

Documentation locations:
- `README.md`: Overview and setup
- `DEPLOYMENT.md`: Deployment instructions
- `SECURITY.md`: Security information
- Code comments: Complex logic
- JSDoc: Function documentation

## Review Process

1. **Automated Checks**
   - Linting passes
   - Tests pass
   - Build succeeds

2. **Code Review**
   - At least one approval required
   - Address reviewer feedback
   - Maintain respectful discussion

3. **Merge**
   - Squash commits if needed
   - Update changelog
   - Close related issues

## Feature Roadmap

Priority features for contribution:

### High Priority
- [ ] Message search functionality
- [ ] File sharing with encryption
- [ ] User profiles and avatars
- [ ] Message reactions
- [ ] Typing indicators
- [ ] Read receipts

### Medium Priority
- [ ] Video calling
- [ ] Screen sharing
- [ ] Message threads
- [ ] User presence (away, busy, etc.)
- [ ] Push notifications
- [ ] Mobile apps (React Native)

### Low Priority
- [ ] Message formatting (markdown)
- [ ] Code syntax highlighting
- [ ] Custom emoji
- [ ] Themes and customization
- [ ] Bot API
- [ ] Webhooks

## Questions?

- Open a discussion on GitHub
- Check existing issues and PRs
- Read the documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
