/**
 * Slack Message Node
 * 
 * Example node showing how to use the Slack OAuth2 credential
 */

const axios = require("axios");

const SlackMessageNode = {
  identifier: "slack-message",
  nodeCategory: "action",
  displayName: "Slack Message",
  name: "slack-message",
  group: ["communication", "slack"],
  version: 1,
  description: "Send messages to Slack channels",
  icon: "💬",
  color: "#4A154B",
  defaults: {
    name: "Slack Message",
  },
  inputs: ["main"],
  outputs: ["main"],
  
  // Support both API Token and OAuth2 credentials
  credentials: [
    {
      name: "slack",
      displayName: "Slack API",
      required: false,
    },
    {
      name: "slackOAuth2",
      displayName: "Slack OAuth2",
      required: false,
      properties: [
        {
          name: "services",
          value: "messaging", // Suggests messaging scopes
        },
      ],
    },
  ],
  
  properties: [
    {
      displayName: "Authentication",
      name: "authentication",
      type: "credential",
      required: true,
      default: "",
      description: "Select Slack credentials (API Token or OAuth2)",
      allowedTypes: ["slack", "slackOAuth2"],
    },
    {
      displayName: "Channel",
      name: "channel",
      type: "string",
      required: true,
      default: "",
      placeholder: "#general or C1234567890",
      description: "Channel name (with #) or Channel ID",
    },
    {
      displayName: "Message",
      name: "message",
      type: "text",
      required: true,
      default: "",
      placeholder: "Hello from Node-Drop!",
      description: "Message text to send",
    },
    {
      displayName: "Thread Timestamp",
      name: "threadTs",
      type: "string",
      default: "",
      placeholder: "1234567890.123456",
      description: "Optional: Reply to a thread by providing the parent message timestamp",
    },
    {
      displayName: "Additional Options",
      name: "additionalOptions",
      type: "collection",
      default: {},
      options: [
        {
          displayName: "Username",
          name: "username",
          type: "string",
          default: "",
          description: "Bot username to display",
        },
        {
          displayName: "Icon Emoji",
          name: "iconEmoji",
          type: "string",
          default: "",
          placeholder: ":robot_face:",
          description: "Emoji to use as the bot icon",
        },
        {
          displayName: "Link Names",
          name: "linkNames",
          type: "boolean",
          default: true,
          description: "Find and link channel names and usernames",
        },
      ],
    },
  ],

  async execute(inputData) {
    const items = inputData.main?.[0] || [];
    const results = [];

    try {
      // Get credentials - try both authentication methods
      let credentials = null;
      let accessToken = null;

      // Try API Token first
      try {
        credentials = await this.getCredentials("slack");
        if (credentials && credentials.accessToken) {
          accessToken = credentials.accessToken;
        }
      } catch (error) {
        // API Token not configured, try OAuth2
      }

      // If no API Token, try OAuth2
      if (!accessToken) {
        try {
          credentials = await this.getCredentials("slackOAuth2");
          if (credentials && credentials.accessToken) {
            accessToken = credentials.accessToken;
          }
        } catch (error) {
          // OAuth2 not configured either
        }
      }

      if (!accessToken) {
        throw new Error("Slack credentials are required. Please configure either Slack API Token or Slack OAuth2 credentials.");
      }

      // Get node parameters
      const channel = this.getNodeParameter("channel");
      const message = this.getNodeParameter("message");
      const threadTs = this.getNodeParameter("threadTs", "");
      const additionalOptions = this.getNodeParameter("additionalOptions", {});

      // Process each input item
      for (const item of items.length > 0 ? items : [{ json: {} }]) {
        try {
          // Build message payload
          const payload = {
            channel: channel,
            text: message,
            link_names: additionalOptions.linkNames !== false,
          };

          // Add optional parameters
          if (threadTs) {
            payload.thread_ts = threadTs;
          }
          if (additionalOptions.username) {
            payload.username = additionalOptions.username;
          }
          if (additionalOptions.iconEmoji) {
            payload.icon_emoji = additionalOptions.iconEmoji;
          }

          // Send message to Slack
          const response = await axios.post(
            "https://slack.com/api/chat.postMessage",
            payload,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.data.ok) {
            throw new Error(response.data.error || "Failed to send message");
          }

          results.push({
            json: {
              success: true,
              channel: response.data.channel,
              timestamp: response.data.ts,
              message: response.data.message,
            },
          });
        } catch (error) {
          if (this.settings?.continueOnFail) {
            results.push({
              json: {
                success: false,
                error: error.message,
              },
            });
          } else {
            throw error;
          }
        }
      }

      return [{ main: results }];
    } catch (error) {
      this.logger.error("Slack Message Node Error:", error);
      throw error;
    }
  },
};

module.exports = SlackMessageNode;
