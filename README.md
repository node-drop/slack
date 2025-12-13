# Slack Node Package

Slack integration for Node-Drop with comprehensive messaging, triggers, and AI tool support.

## What's Included

### Nodes

**Slack Message Node**
- Send text and Block Kit messages
- Update and delete messages
- Upload files to channels
- Add emoji reactions
- Template expressions for dynamic content

**Slack Trigger Node**
- 14 event types (messages, reactions, mentions, etc.)
- Channel and user filtering
- Keyword and regex pattern matching
- Bot message filtering
- Thread detection
- User/channel info enrichment

**Slack Tool Node**
- AI Agent integration
- Send messages via AI
- List channels
- Get user information

### Credentials
- **Slack API Token** - Simple bot token authentication
- **Slack OAuth2** - OAuth2 authentication for Slack workspace

### OAuth Provider
- **Slack OAuth Provider** - Handles OAuth2 flow for Slack

## Features

### Slack Message Node

**Multiple Operations**
- Send messages (text or Block Kit)
- Update existing messages
- Delete messages
- Upload files
- Add emoji reactions

**Rich Messaging**
- Plain text messages
- Block Kit layouts (buttons, images, sections)
- Interactive components
- Markdown formatting

**Dynamic Content**
- Template expressions: `{{json.field}}`
- Nested field access: `{{json.user.name}}`
- Array elements: `{{json.items.0}}`

**Production Ready**
- Automatic retry with exponential backoff
- Configurable timeouts and retries
- Detailed error messages
- Structured logging

### Slack Trigger Node

**Event-Driven Automation**
- 14 event types supported
- Message posted, app mentions, reactions
- Channel/user changes, file shares
- Pins, team joins, and more

**Smart Filtering**
- Channel filtering (specific channels only)
- User filtering (specific users only)
- Keyword matching (case-insensitive)
- Regex pattern matching
- Bot message filtering
- Thread detection

**Rich Event Data**
- Automatic user info enrichment
- Channel info enrichment
- Message context retrieval
- Full event metadata

**Security**
- Slack signature verification
- Event deduplication
- Secure credential handling

### Slack Tool Node

**AI Agent Integration**
- Connect to AI Agent's tools input
- Send messages via AI
- List available channels
- Get user information
- Automatic credential handling

## Installation

This package is included by default in Node-Drop. If you're installing it separately:

```bash
npm install
```

## Quick Start

### 1. Create Slack App

1. Go to [Slack API](https://api.slack.com/apps)
2. Click "Create New App" → "From scratch"
3. Enter app name and select workspace
4. Go to "OAuth & Permissions"
5. Add redirect URL: `http://localhost:3000/oauth/callback`
6. Add Bot Token Scopes:
   - `chat:write` (send, update, delete messages)
   - `files:write` (upload files)
   - `reactions:write` (add reactions)
   - `chat:write.customize` (custom username/icon - optional)
   - `channels:read` (list channels - optional)
   - `users:read` (user info - optional)

### 2. Get Credentials

**Option A: OAuth2 (Recommended)**
1. Go to "Basic Information"
2. Copy "Client ID" and "Client Secret"
3. In Node-Drop: Add "Slack OAuth2" credential
4. Authorize via popup

**Option B: Bot Token (Simple)**
1. Go to "OAuth & Permissions"
2. Copy "Bot User OAuth Token" (starts with `xoxb-`)
3. In Node-Drop: Add "Slack API" credential
4. Paste token

### 3. Use in Workflow

**Send a Simple Message:**
```
Operation: Send Message
Channel: #general
Message: Hello World!
```

**Send with Dynamic Content:**
```
Operation: Send Message
Channel: {{json.channel}}
Message: User {{json.name}} completed {{json.task}}
```

**Send Block Kit Message:**
```
Operation: Send Message
Message Type: Block Kit
Blocks JSON: [
  {
    "type": "section",
    "text": {"type": "mrkdwn", "text": "Hello *World* :wave:"}
  }
]
```

**Update a Message:**
```
Operation: Update Message
Channel: C1234567890
Message Timestamp: {{json.ts}}
Message: Updated content!
```

**Upload a File:**
```
Operation: Upload File
Channel: #reports
File Content: {{json.csvData}}
Filename: report.csv
```

**Add a Reaction:**
```
Operation: Add Reaction
Channel: C1234567890
Message Timestamp: {{json.ts}}
Emoji Name: thumbsup
```

## Common Use Cases

### Slack Message Node

**Alert Notifications**
```
Monitor → Slack Message
           ↓
  Channel: #alerts
  Message: 🚨 {{json.severity}}: {{json.message}}
```

**Status Updates**
```
Task Start → Slack (Send "Processing...")
              ↓ Save timestamp
           Long Task
              ↓
           Slack (Update "Complete!")
              ↑ Use saved timestamp
```

**File Reports**
```
Generate Report → Slack (Upload File)
       ↓              ↓
   {{json.data}}  Filename: report-{{json.date}}.csv
```

**Interactive Approvals**
```
Slack (Send Block Kit with buttons)
  ↓
[Approve] [Reject] buttons
  ↓
Webhook receives button click
  ↓
Process approval
```

### Slack Trigger Node

**Auto-Respond to Keywords**
```
Slack Trigger (Message Posted)
  ↓ Keyword: "help"
Slack Message (Reply)
  ↓ "How can I help you?"
```

**Approval via Reactions**
```
Slack Trigger (Reaction Added)
  ↓ Emoji: "white_check_mark"
  ↓ Channel: "#approvals"
HTTP Request (Approve)
  ↓
Slack Message (Update)
  ↓ "✅ Approved"
```

**Support Ticket Creation**
```
Slack Trigger (App Mention)
  ↓ Keyword: "ticket"
Create Ticket (API)
  ↓
Slack Message (Reply)
  ↓ "Ticket #{{json.id}} created"
```

**Welcome New Members**
```
Slack Trigger (Member Joined)
  ↓
Slack Message (Welcome)
  ↓ "Welcome to the team!"
```

### Slack Tool Node

**AI-Powered Slack Bot**
```
Slack Trigger (App Mention)
  ↓
AI Agent (with Slack Tool)
  ↓
Automatically sends response to Slack
```

## Block Kit Examples

### Simple Rich Message
```json
[
  {
    "type": "header",
    "text": {"type": "plain_text", "text": "Deployment Complete ✅"}
  },
  {
    "type": "section",
    "fields": [
      {"type": "mrkdwn", "text": "*Environment:*\nProduction"},
      {"type": "mrkdwn", "text": "*Version:*\nv2.1.0"}
    ]
  }
]
```

### Interactive Buttons
```json
[
  {
    "type": "section",
    "text": {"type": "mrkdwn", "text": "Approve this request?"}
  },
  {
    "type": "actions",
    "elements": [
      {
        "type": "button",
        "text": {"type": "plain_text", "text": "Approve"},
        "style": "primary",
        "action_id": "approve"
      }
    ]
  }
]
```

Design your Block Kit messages: [Block Kit Builder](https://app.slack.com/block-kit-builder)

## Configuration

### Retry Settings
```
Options > Max Retries: 3 (default)
Options > Retry Delay: 1000ms (default)
Options > Timeout: 30000ms (default)
```

### Message Options
```
Additional Options > Username: Custom bot name
Additional Options > Icon Emoji: :robot_face:
Additional Options > Unfurl Links: true
Additional Options > Markdown: true
```

## Error Handling

The node provides specific, actionable error messages:

| Error | Solution |
|-------|----------|
| `channel_not_found` | Check channel ID/name |
| `not_in_channel` | Invite bot to channel |
| `invalid_auth` | Check credentials |
| `rate_limited` | Auto-retries enabled |
| `missing_scope` | Add required OAuth scope |

## Testing

Run the test suite:

```bash
# Test all nodes
node tests/test-slack-node.js

# Test message node
node tests/test-slack-message.js

# Test trigger node
node tests/test-slack-trigger.js
```

With integration tests:
```bash
export SLACK_TOKEN=xoxb-your-token
export SLACK_CHANNEL=#test
node tests/test-slack-message.js
```

## Architecture

```
slack/
├── nodes/
│   ├── Slack.node.js              # Message node
│   ├── SlackTrigger.node.js       # Trigger node
│   └── SlackTool.node.js          # AI tool node
├── credentials/
│   ├── slack.credentials.js       # API Token credential
│   └── SlackOAuth2.credentials.js # OAuth2 credential
├── oauth/
│   └── SlackOAuthProvider.js      # OAuth provider
├── examples/
│   ├── advanced-usage.js          # Message examples
│   └── slack-trigger-workflows.js # Trigger examples
├── tests/
│   ├── test-slack-node.js         # Node tests
│   ├── test-slack-message.js      # Message node tests
│   └── test-slack-trigger.js      # Trigger node tests
├── package.json                    # Package manifest
├── index.js                        # Package exports
└── README.md                       # This file
```

## License

MIT
