# 📊 Annual Self-Evaluation Script

A Node.js tool that analyzes your Slack channel history and uses chat-GPT to generate a structured annual performance self-evaluation. Perfect for engineers who want to reflect on their year's accomplishments with concrete data from their work communications.

## 🎯 What It Does

This script:

1. **Fetches** your Slack channel message history (up to 5,000 messages)
2. **Analyzes** the content using OpenAI's GPT-4o model
3. **Generates** a comprehensive self-evaluation organized by quarter, including:
   - Key accomplishments and projects
   - Technical contributions
   - Collaboration highlights
   - Health/Happiness/Output self-assessment
   - ROI and value creation insights

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **A Slack workspace** with a bot app configured
- **An OpenAI API key** with access to GPT

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/annual-eval-script.git
cd annual-eval-script
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create a Slack App

1. Go to [Slack API Apps](https://api.slack.com/apps) and create a new app
2. Under **OAuth & Permissions**, add the following **Bot Token Scopes**:
   - `channels:history` - Read messages from public channels
   - `channels:join` - Join public channels
   - `channels:read` - View basic channel info
   - `groups:history` - Read messages from private channels (if needed)
   - `groups:read` - View basic info about private channels
3. Install the app to your workspace
4. Copy the **Bot User OAuth Token** (starts with `xoxb-`)

### 4. Get Your Channel ID

1. Open Slack and navigate to the channel you want to analyze
2. Click the channel name at the top to open channel details
3. At the bottom of the modal, copy the **Channel ID** (e.g., `C01ABCD2EFG`)

> 💡 **Tip:** For best results, use a channel where you're most active—like your team's engineering channel or a project-specific channel.

### 5. Configure Environment Variables

Create a `.env` file in the project root:

```bash
SLACK_TOKEN=xoxb-your-slack-bot-token
SLACK_CHANNEL_ID=C01ABCD2EFG
OPENAI_API_KEY=sk-your-openai-api-key
```

> ⚠️ **Important:** Never commit your `.env` file to version control!

### 6. Run the Script

```bash
node self-eval-script.js
```

The evaluation will be printed to your console. You can redirect it to a file:

```bash
node self-eval-script.js > my-2024-evaluation.md
```

## 🎨 Customizing the Evaluation Format

The evaluation format is defined in the `format` variable at the top of `self-eval-script.js`. You can customize it to match your company's evaluation template or personal preferences.

### Current Format Structure

```javascript
const format = `# What changes occurred in 2024 in my orbit?

### Q1: January, February, and March:
- 
**Health:** 
**Happiness:** 
**My Organizational Output:** 
**Overall:** 

// ... continues for Q2, Q3, Q4 ...

# What were some of the difficult decisions my Org was facing?
# What investments were made in me from the org?
# How did my role and responsibilities evolve?
// ... additional reflection questions ...
`;
```

### Customization Ideas

**Change the year:**
Update references from "2024" to your evaluation year.

**Add company-specific sections:**

```javascript
const format = `
# Core Competencies Assessment
## Technical Excellence:
## Collaboration & Communication:
## Innovation & Problem-Solving:
// ...
`;
```

**Include your professional goals:**
The script includes a `professionalGoals` variable (currently empty) that you can populate:

```javascript
const professionalGoals = `
1. Lead the migration to microservices architecture
2. Mentor two junior engineers
3. Improve API response times by 30%
`;
```

Then reference it in the GPT prompt to have the AI evaluate your progress against those goals.

## 🔧 Advanced Configuration

### Adjusting Message Limits

By default, the script fetches up to 5,000 messages. To change this, modify line 147:

```javascript
} while (cursor && messages.length < 5000); // Adjust this number
```

### Using a Different OpenAI Model

Change the model on line 178:

```javascript
model: "gpt-4o", // Try "gpt-4-turbo" or "gpt-4" for different results
```

### Adjusting Response Creativity

Modify the `temperature` parameter on line 239 (0 = more focused, 1 = more creative):

```javascript
temperature: 0.7, // Default: 0.7
```

## 🤝 Contributing

We'd love your contributions! Here are some ideas:

- **Multi-channel analysis** - Aggregate messages from multiple channels
- **Team evaluation mode** - Generate evaluations for team members (with consent!)
- **Export formats** - Add PDF or HTML export options
- **Date range filtering** - Analyze specific time periods
- **Sentiment analysis** - Track mood and engagement over time

### How to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Example Output

```markdown
# What changes occurred in 2024 in my orbit?

### Q1: January, February, and March:

- Led the authentication service rewrite, reducing login latency by 45%
- Onboarded 3 new team members with comprehensive documentation
- Implemented CI/CD pipeline improvements cutting deploy time from 30min to 8min

**Health:** Good - Maintained work-life balance despite Q1 crunch
**Happiness:** High - Energized by technical challenges
**My Organizational Output:** High - Delivered 2 major features ahead of schedule
**Overall:** Strong start to the year with significant infrastructure wins
...
```

## 🐛 Troubleshooting

| Error               | Solution                                                         |
| ------------------- | ---------------------------------------------------------------- |
| `not_in_channel`    | Invite your Slack bot to the channel with `/invite @YourBotName` |
| `channel_not_found` | Verify the channel ID is correct and the channel exists          |
| `missing_scope`     | Add the required OAuth scopes in your Slack app settings         |
| `invalid_api_key`   | Check your OpenAI API key is valid and has GPT-4 access          |

## 📜 License

ISC License - Feel free to use, modify, and distribute!

---

**Built for engineers, by engineers.** 🛠️

If this tool helped with your annual review, give it a ⭐ and share it with your team!
