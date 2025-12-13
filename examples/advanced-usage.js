/**
 * Advanced Slack Message Node Examples
 * 
 * These examples demonstrate the enhanced capabilities of the Slack Message node
 */

// Example 1: Send a rich Block Kit message with buttons
const blockKitExample = {
  operation: "sendMessage",
  channel: "#general",
  messageType: "blocks",
  blocks: [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: "🚀 Deployment Notification"
      }
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: "*Environment:*\nProduction"
        },
        {
          type: "mrkdwn",
          text: "*Version:*\nv2.1.0"
        },
        {
          type: "mrkdwn",
          text: "*Status:*\n✅ Success"
        },
        {
          type: "mrkdwn",
          text: "*Duration:*\n3m 24s"
        }
      ]
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: "Deployment completed successfully. All services are running."
      }
    },
    {
      type: "actions",
      elements: [
        {
          type: "button",
          text: {
            type: "plain_text",
            text: "View Logs"
          },
          url: "https://example.com/logs",
          action_id: "view_logs"
        },
        {
          type: "button",
          text: {
            type: "plain_text",
            text: "Rollback"
          },
          style: "danger",
          action_id: "rollback"
        }
      ]
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: "Deployed by @john.doe | <https://github.com/org/repo/commit/abc123|abc123>"
        }
      ]
    }
  ]
};

// Example 2: Dynamic message with template expressions
const templateExample = {
  operation: "sendMessage",
  channel: "{{json.alertChannel}}", // From previous node
  message: "🚨 *{{json.severity}}* Alert\n\n*Service:* {{json.serviceName}}\n*Message:* {{json.errorMessage}}\n*Time:* {{json.timestamp}}",
  additionalOptions: {
    iconEmoji: ":rotating_light:",
    unfurlLinks: false
  }
};

// Example 3: Send message, then update it after processing
const updateWorkflow = {
  // Step 1: Send initial message
  step1: {
    operation: "sendMessage",
    channel: "#tasks",
    message: "⏳ Processing your request..."
  },
  // Output: { timestamp: "1234567890.123456", channel: "C1234567890" }
  
  // Step 2: Do some work...
  
  // Step 3: Update the message
  step3: {
    operation: "updateMessage",
    channelId: "{{json.channel}}", // From step 1 output
    messageTs: "{{json.timestamp}}", // From step 1 output
    message: "✅ Request completed successfully!\n\nResult: {{json.result}}"
  }
};

// Example 4: Upload a generated report
const fileUploadExample = {
  operation: "uploadFile",
  channel: "#reports",
  fileContent: "{{json.csvData}}", // CSV content from previous node
  filename: "daily-report-{{json.date}}.csv",
  initialComment: "📊 Daily report for {{json.date}}\n\nTotal records: {{json.recordCount}}"
};

// Example 5: Send message in thread with reactions
const threadExample = {
  // Step 1: Send parent message
  step1: {
    operation: "sendMessage",
    channel: "#support",
    message: "New support ticket #{{json.ticketId}}\n\n*Issue:* {{json.issue}}\n*Priority:* {{json.priority}}"
  },
  // Output: { timestamp: "1234567890.123456" }
  
  // Step 2: Reply in thread
  step2: {
    operation: "sendMessage",
    channel: "#support",
    message: "Assigned to @{{json.assignee}}",
    threadTs: "{{json.parentTimestamp}}" // From step 1
  },
  
  // Step 3: Add reaction to parent
  step3: {
    operation: "addReaction",
    channelId: "C1234567890",
    messageTs: "{{json.parentTimestamp}}",
    emojiName: "eyes" // Indicates someone is looking at it
  }
};

// Example 6: Alert with metadata for tracking
const metadataExample = {
  operation: "sendMessage",
  channel: "#alerts",
  message: "🔥 High CPU usage detected on server-01",
  additionalOptions: {
    metadata: {
      event_type: "server_alert",
      event_payload: {
        server_id: "server-01",
        metric: "cpu",
        threshold: 90,
        current_value: 95,
        alert_id: "alert-123"
      }
    }
  }
};

// Example 7: Formatted message with all options
const fullFeaturedExample = {
  operation: "sendMessage",
  channel: "#general",
  message: "*Project Update*\n\n• Feature A: ✅ Complete\n• Feature B: 🔄 In Progress\n• Feature C: 📋 Planned\n\nNext standup: <!date^1234567890^{date_short_pretty} at {time}|Tomorrow at 10 AM>",
  threadTs: "", // Empty = new message, not a reply
  additionalOptions: {
    username: "Project Bot",
    iconEmoji: ":rocket:",
    linkNames: true,
    parse: "full",
    unfurlLinks: true,
    unfurlMedia: true,
    mrkdwn: true,
    replyBroadcast: false
  },
  options: {
    timeout: 30000,
    maxRetries: 3,
    retryDelay: 1000
  }
};

// Example 8: Multi-step workflow with error handling
const complexWorkflow = {
  // Send initial notification
  step1: {
    operation: "sendMessage",
    channel: "#deployments",
    messageType: "blocks",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "🚀 Starting deployment of *{{json.appName}}* v{{json.version}}"
        }
      }
    ]
  },
  
  // If deployment succeeds, update message
  onSuccess: {
    operation: "updateMessage",
    channelId: "{{json.channel}}",
    messageTs: "{{json.timestamp}}",
    messageType: "blocks",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "✅ Successfully deployed *{{json.appName}}* v{{json.version}}"
        }
      }
    ]
  },
  
  // Add success reaction
  addReaction: {
    operation: "addReaction",
    channelId: "{{json.channel}}",
    messageTs: "{{json.timestamp}}",
    emojiName: "white_check_mark"
  },
  
  // If deployment fails, update with error
  onError: {
    operation: "updateMessage",
    channelId: "{{json.channel}}",
    messageTs: "{{json.timestamp}}",
    messageType: "blocks",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "❌ Deployment failed for *{{json.appName}}* v{{json.version}}\n\n*Error:* {{json.error}}"
        }
      }
    ]
  }
};

// Example 9: Batch notifications with continue on fail
const batchExample = {
  // Input: Array of users to notify
  // [{ channel: "@user1", message: "..." }, { channel: "@user2", message: "..." }]
  
  operation: "sendMessage",
  channel: "{{json.channel}}", // Different for each item
  message: "{{json.message}}", // Different for each item
  
  // Enable continue on fail to process all items even if some fail
  settings: {
    continueOnFail: true
  }
};

// Example 10: Interactive approval workflow
const approvalWorkflow = {
  operation: "sendMessage",
  channel: "#approvals",
  messageType: "blocks",
  blocks: [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: "Approval Required"
      }
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: "*Request:* {{json.requestTitle}}\n*Requested by:* <@{{json.requesterId}}>\n*Amount:* ${{json.amount}}"
      }
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: "*Justification:*\n{{json.justification}}"
      }
    },
    {
      type: "actions",
      block_id: "approval_actions",
      elements: [
        {
          type: "button",
          text: {
            type: "plain_text",
            text: "✅ Approve"
          },
          style: "primary",
          value: "approve",
          action_id: "approve_request"
        },
        {
          type: "button",
          text: {
            type: "plain_text",
            text: "❌ Reject"
          },
          style: "danger",
          value: "reject",
          action_id: "reject_request"
        },
        {
          type: "button",
          text: {
            type: "plain_text",
            text: "💬 Comment"
          },
          value: "comment",
          action_id: "comment_request"
        }
      ]
    }
  ]
};

module.exports = {
  blockKitExample,
  templateExample,
  updateWorkflow,
  fileUploadExample,
  threadExample,
  metadataExample,
  fullFeaturedExample,
  complexWorkflow,
  batchExample,
  approvalWorkflow
};
