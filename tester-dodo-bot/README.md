# 🤖 TesterDoDo Bot - Stage 1

A Slack bot that handles the `/testerDoDo` slash command for triggering test pipelines. This is **Stage 1** which focuses on command parsing and validation.

## 📋 Features

- ✅ Slash command `/testerDoDo` handler
- ✅ Argument parsing for repo, URL, and test type
- ✅ Input validation with helpful error messages
- ✅ Formatted Slack responses
- ✅ Immediate acknowledgment (no timeouts)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- A Slack workspace where you have permission to install apps
- [ngrok](https://ngrok.com/) installed for local development

### 1. Clone and Install

```bash
cd tester-dodo-bot
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your Slack credentials (obtained in step 3):

```env
SLACK_SIGNING_SECRET=your_signing_secret
SLACK_BOT_TOKEN=xoxb-your-bot-token
PORT=3000
```

### 3. Create a Slack App

1. Go to [https://api.slack.com/apps](https://api.slack.com/apps)
2. Click **"Create New App"**
3. Choose **"From scratch"**
4. Enter app name: `TesterDoDo Bot`
5. Select your workspace
6. Click **"Create App"**

### 4. Configure OAuth & Permissions

1. In the left sidebar, click **"OAuth & Permissions"**
2. Scroll to **"Scopes"** → **"Bot Token Scopes"**
3. Add these scopes:
   - `commands` - For slash commands
   - `chat:write` - For sending messages
4. Scroll up and click **"Install to Workspace"**
5. Authorize the app
6. Copy the **"Bot User OAuth Token"** (starts with `xoxb-`)
7. Paste it into your `.env` file as `SLACK_BOT_TOKEN`

### 5. Get Signing Secret

1. Go to **"Basic Information"** in the left sidebar
2. Scroll to **"App Credentials"**
3. Copy the **"Signing Secret"**
4. Paste it into your `.env` file as `SLACK_SIGNING_SECRET`

### 6. Start ngrok

In a **separate terminal**, run:

```bash
ngrok http 3000
```

You'll see output like:

```
Forwarding    https://abc123.ngrok.io -> http://localhost:3000
```

**Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

> ⚠️ **Note:** The ngrok URL changes every time you restart ngrok (unless you have a paid plan). You'll need to update Slack's slash command URL each time.

### 7. Configure Slash Command

1. Go back to your Slack app settings
2. Click **"Slash Commands"** in the left sidebar
3. Click **"Create New Command"**
4. Fill in:
   - **Command:** `/testerDoDo`
   - **Request URL:** `https://your-ngrok-url.ngrok.io/slack/events`
   - **Short Description:** `Trigger test pipeline for a repository`
   - **Usage Hint:** `<org/repo> <url> <frontend|backend>`
5. Click **"Save"**

### 8. Start the Bot

```bash
npm start
```

You should see:

```
═══════════════════════════════════════════════════════
  🤖 TesterDoDo Bot is running!
═══════════════════════════════════════════════════════
  📡 Listening on port 3000
  🔗 Expose with: ngrok http 3000
  📝 Slash command: /testerDoDo <repo> <url> <type>
═══════════════════════════════════════════════════════
```

### 9. Test It!

Go to any channel in your Slack workspace and type:

```
/testerDoDo my-org/my-repo https://beta.myapp.com frontend
```

---

## 📖 Command Usage

### Syntax

```
/testerDoDo <repo> <url> <frontend|backend>
```

### Arguments

| Argument | Description | Validation |
|----------|-------------|------------|
| `repo` | GitHub repository | Must contain `/` (e.g., `org/repo`) |
| `url` | URL to test | Must start with `http://` or `https://` |
| `type` | Testing type | Must be `frontend` or `backend` |

### Examples

**Valid commands:**

```
/testerDoDo my-org/my-repo https://beta.myapp.com frontend
/testerDoDo acme-corp/web-app http://staging.example.com backend
/testerDoDo company/api https://api.test.com backend
```

**Invalid commands:**

```
/testerDoDo my-repo https://beta.myapp.com frontend     ❌ (repo missing org/)
/testerDoDo my-org/repo beta.myapp.com frontend         ❌ (url missing http(s)://)
/testerDoDo my-org/repo https://beta.myapp.com full     ❌ (type not frontend/backend)
```

---

## 📬 Response Examples

### ✅ Valid Command Response

```
🚀 TesterDoDo Command Received!

• Repository: my-org/my-repo
• URL: https://beta.myapp.com
• Testing Type: frontend

(Next steps: triggering test pipeline in future stages...)
```

### ❌ Invalid Command Response

```
❌ Invalid command usage.

Correct format:
/testerDoDo <org/repo> <url> <frontend|backend>

Issues found:
• `repo` must be in format `org/repo`

Example:
/testerDoDo my-org/my-repo https://beta.myapp.com frontend
```

---

## 🔧 Troubleshooting

### "dispatch_failed" error

- Make sure ngrok is running
- Verify the Request URL in Slack matches your ngrok HTTPS URL
- Ensure the URL ends with `/slack/events`

### "invalid_auth" error

- Check that `SLACK_BOT_TOKEN` is correct and starts with `xoxb-`
- Make sure you've installed the app to your workspace

### "request_timeout" error

- The bot must acknowledge commands within 3 seconds
- This implementation uses `ack()` immediately, so this shouldn't happen
- Check that your server is running and reachable

### Bot doesn't respond

- Check console logs for errors
- Verify the slash command is installed in your workspace
- Make sure the bot has been added to the channel (or use it in a DM)

---

## 📁 Project Structure

```
tester-dodo-bot/
├── package.json      # Dependencies and scripts
├── index.js          # Main bot application
├── .env.example      # Environment variable template
├── .env              # Your actual credentials (git-ignored)
└── README.md         # This file
```

---

## 🛣️ Roadmap

- **Stage 1** ✅ - Slash command parsing and validation (this stage)
- **Stage 2** 🔜 - Test pipeline integration
- **Stage 3** 🔜 - Results reporting

---

## 📝 Development

### Run with auto-reload (Node.js 18+)

```bash
npm run dev
```

### Console Output

The bot logs all command activity:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📥 Received /testerDoDo command
   User: john.doe
   Channel: general
   Text: "my-org/my-repo https://beta.myapp.com frontend"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 Parsed arguments:
   repo: my-org/my-repo
   url: https://beta.myapp.com
   testType: frontend
✅ Validation results:
   repo valid: true
   url valid: true
   testType valid: true
✨ Command is valid! Sending success response...
📤 Success response sent!
```

---

## 📄 License

MIT
