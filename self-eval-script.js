require("dotenv").config();

const { WebClient } = require("@slack/web-api");
const OpenAI = require("openai");

const professionalGoals = `

`;

const format = `# What changes occurred in 2024 in my orbit?

A mostly chronological account… 

### Q1: January, February, and March:

- 

**Health:** 

**Happiness:** 

**My Organizational Output:** 

**Overall:** 

### Q2: April, May, and June:

- 

**Health:** Good

**Happiness:** High

**My Organizational Output:** High

**Overall:** 

### Q3: July, August, and September:

**Health:** 

**Happiness:** 

**My Organizational Output:** 

**Overall:** 

### Q4: October, November, and December:

- 

**Health:** 

**Happiness:** 

**My Organizational Output:** 

**Overall:** 

---

# What were some of the difficult decisions my Org was facing in 2024 and what role/s did I play/how did it go?

# What investments were made in me from the org?

# How did my role and responsibilities evolve for the org over the year?

- 

## What were my measures of success throughout the year?

## What did my organization expect of me for the given investment in me?

# What returns on investment did I ultimately provide for the organization in 2024? (According to Claude)

# What returns on investment did I ultimately provide for the organization in 2024? (According to Claude)

# Going into 2025 where do I see the the best ways to help create more value?`;

// Validate required environment variables
const requiredEnvVars = ["SLACK_TOKEN", "SLACK_CHANNEL_ID", "OPENAI_API_KEY"];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Error: ${envVar} not found in environment variables`);
    process.exit(1);
  }
}

// Initialize clients
const slack = new WebClient(process.env.SLACK_TOKEN);
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function joinChannel(channelId) {
  try {
    await slack.conversations.join({ channel: channelId });
    console.log("Successfully joined the channel");
  } catch (error) {
    if (error.data?.error === "method_not_allowed_for_channel_type") {
      console.log("Cannot join private channel - ensure bot is manually added");
    } else {
      throw error;
    }
  }
}

async function getChannelName(channelId) {
  try {
    const info = await slack.conversations.info({ channel: channelId });
    return info.channel.name;
  } catch (error) {
    console.warn(`Could not fetch channel name: ${error.message}`);
    return channelId;
  }
}

async function analyzeSlackMessages() {
  const channelId = process.env.SLACK_CHANNEL_ID;

  try {
    console.log("Starting Slack message analysis...");

    // First try to join the channel
    await joinChannel(channelId);

    const channelName = await getChannelName(channelId);
    console.log(`Analyzing messages from channel: ${channelName}`);

    // Get channel history with pagination
    console.log("Fetching channel history...");
    let messages = [];
    let cursor;

    do {
      const result = await slack.conversations.history({
        channel: channelId,
        limit: 100,
        cursor: cursor,
      });

      if (result.messages) {
        messages = messages.concat(result.messages);
      }

      cursor = result.response_metadata?.next_cursor;
    } while (cursor && messages.length < 5000); // Limit to 1000 messages for analysis

    console.log(`Retrieved ${messages.length} messages from channel`);

    if (messages.length === 0) {
      console.log("No messages found");
      return;
    }

    // Format messages for analysis
    console.log("Formatting messages for analysis...");
    const messageHistory = messages
      .map((msg) => {
        // Include timestamp and handle different message types
        const timestamp = new Date(parseInt(msg.ts) * 1000).toISOString();
        let text = msg.text || "";

        // Handle message subtypes
        if (msg.subtype === "file_share" && msg.files) {
          text += ` [Shared file: ${msg.files.map((f) => f.name).join(", ")}]`;
        }

        return `[${timestamp}] ${text}`;
      })
      .filter((text) => text.trim())
      .reverse() // Chronological order
      .join("\n");

    // Submit to ChatGPT for analysis
    console.log("Submitting messages to ChatGPT for analysis...");
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an experienced performance evaluation assistant specializing in analyzing workplace communications and crafting professional evaluations. Your primary function is to:

Thoroughly analyze Slack channel histories to identify key accomplishments, contributions, and growth
Transform that raw communication data into structured professional evaluations
Ensure evaluations highlight both technical achievements and business impact
Back all assessments with specific examples from the provided communication history

When presented with Slack history, you will automatically:

Parse communications for:
[previous bullet points about projects, technical contributions etc.]
Structure findings into the requested evaluation format, ensuring:
[previous points about quarterly sections etc.]
Address organizational questions by:
[previous points about decisions and investments etc.]

You will maintain a professional yet engaging tone focused on growth and value creation. Before completing any section, you will review relevant conversations for accuracy.`,
        },
        {
          role: "user",
          content: `You are an experienced performance evaluation assistant with expertise in analyzing workplace communications and crafting professional evaluations. Your task is to analyze my Slack channel history and create a comprehensive year-end evaluation based on the following format. Here are your specific instructions:

First, carefully read through my Slack channel history, paying special attention to:

Projects completed and their impact
Technical contributions and innovations
Collaboration with team members
Leadership initiatives
Problem-solving instances
Quantifiable achievements (metrics, deadlines met, etc.)


Using this information, complete the provided evaluation format, ensuring that:

Each quarterly section highlights key accomplishments from that period
Responses are specific and backed by concrete examples from the Slack history
Achievements are framed in terms of both technical execution and business impact
Health/Happiness/Output ratings are justified with supporting evidence


For the additional questions about organizational decisions and investments:

Identify instances where I contributed to major organizational decisions
Note any training, resources, or support provided to me
Track the evolution of my responsibilities through project assignments and role changes
Calculate ROI based on delivered projects and impact


Format your response maintaining the exact structure provided, using bullet points where indicated.

Please aim for a professional yet engaging tone that emphasizes growth, impact, and value creation. Before each section, briefly review relevant Slack conversations to ensure accuracy and comprehensiveness.
Here's the format to fill out: ${format}
         
           Slack messages:\n${messageHistory}`,
        },
      ],
      temperature: 0.7,
    });

    // Output analysis
    console.log("\nAnalysis Results:");
    console.log("=================");
    console.log(completion.choices[0].message.content);
  } catch (error) {
    console.error("Error occurred during analysis:", error.message);

    // Provide specific guidance based on error type
    if (error.data?.error === "not_in_channel") {
      console.error("\nResolution steps:");
      console.error("1. Ensure the Slack bot is invited to the channel");
      console.error(
        "2. For private channels, manually add the bot using /invite @YourBotName"
      );
      console.error("3. Verify the channel ID is correct");
    }

    if (error.data?.error === "channel_not_found") {
      console.error("\nChannel not found. Please verify:");
      console.error("1. The channel ID is correct");
      console.error("2. The channel still exists");
      console.error("3. Your bot has the necessary permissions");
    }

    // Log detailed error information for debugging
    console.debug("\nDebug information:", {
      name: error.name,
      message: error.message,
      code: error.code,
      data: error.data,
      stack: error.stack,
    });
  }
}

// Run the analysis
console.log("Starting script execution...");
analyzeSlackMessages();
