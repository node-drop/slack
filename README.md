# Slack Node Package

This package provides Slack integration for Node-Drop, including OAuth2 authentication and messaging capabilities.

## What's Included

### Nodes
- **Slack Message** - Send messages to Slack channels

### Credentials
- **Slack OAuth2** - OAuth2 authentication for Slack workspace

### OAuth Provider
- **Slack OAuth Provider** - Handles OAuth2 flow for Slack

## Features

✅ **Automatic Registration** - When this node package is loaded, it automatically:
- Registers the Slack OAuth2 credential type
- Registers the Slack OAuth provider
- Makes "Slack OAuth2" available in the credentials UI

✅ **Modular** - Can be installed/uninstalled independently
✅ **Self-contained** - All Slack-related code in one package
✅ **Extensible** - Easy to add more Slack nodes

## Installation

This package is included by default in Node-Drop. If you're installing it separately:

```bash
npm install @node-drop/slack-nodes
```

## Usage

### 1. Create Slack App

1. Go to [Slack API](https://api.slack.com/apps)
2. Click "Create New App" → "From scratch"
3. Enter app name and select workspace
4. Go to "OAuth & Permissions"
5. Add redirect URL: `http://localhost:3000/oauth/callback`
6. Add Bot Token Scopes:
   - `chat:write`
   - `channels:read`
   - `channels:history`
   - `users:read`

### 2. Get Credentials

1. Go to "Basic Information"
2. Copy "Client ID" and "Client Secret"

### 3. Add Credential in Node-Drop

1. Go to Credentials page
2. Click "Add Credential"
3. Select "Slack OAuth2" (under Communication category)
4. Enter Client ID and Client Secret
5. Click "Sign in with Slack OAuth2"
6. Authorize in popup

### 4. Use in Workflow

1. Add "Slack Message" node to your workflow
2. Select your Slack OAuth2 credential
3. Configure channel and message
4. Execute!

## Architecture

This package demonstrates the modular OAuth architecture:

```
slack/
├── nodes/
│   └── SlackMessage.node.js          # Slack message node
├── credentials/
│   └── SlackOAuth2.credentials.js    # Credential definition
├── oauth/
│   └── SlackOAuthProvider.js         # OAuth provider implementation
├── package.json                       # Package manifest
├── index.js                           # Package exports
└── README.md                          # This file
```

## Benefits of This Approach

### For Users
- Install only the integrations you need
- Smaller bundle size
- Faster load times

### For Developers
- Easy to create new integrations
- No need to modify core code
- Can publish to npm independently

### For Platform
- Scalable to 1000+ integrations
- No core code pollution
- Community can contribute easily

## Creating Your Own OAuth Node Package

Use this as a template! To create a new OAuth integration:

1. Copy this folder structure
2. Replace "Slack" with your service name
3. Update OAuth endpoints and scopes
4. Implement your nodes
5. Done!

See `CUSTOM_CREDENTIALS_GUIDE.md` for detailed instructions.

## License

MIT
