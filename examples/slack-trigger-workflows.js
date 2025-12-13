/**
 * Slack Trigger Node - Example Workflows
 * 
 * Real-world examples of using the Slack Trigger node
 */

// Example 1: Auto-respond to help requests
const helpBotWorkflow = {
  name: "Help Bot",
  description: "Auto-respond when users ask for help",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "message",
      channelFilter: "#support, #help",
      keywordFilter: "help, question, how to",
      ignoreBots: true,
    }
  },
  
  actions: [
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        threadTs: "{{json.ts}}", // Reply in thread
        message: "Hi {{json.userInfo.real_name}}! 👋\n\nI see you need help. Our support team will respond shortly.\n\nIn the meantime, check out our FAQ: https://example.com/faq"
      }
    }
  ]
};

// Example 2: Approval workflow with reactions
const approvalWorkflow = {
  name: "Approval Workflow",
  description: "Process approvals via emoji reactions",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "reaction_added",
      channelFilter: "#approvals",
      emojiFilter: "white_check_mark, x",
    }
  },
  
  actions: [
    {
      node: "Switch",
      config: {
        conditions: [
          {
            case: "{{json.reaction}} === 'white_check_mark'",
            route: "approve"
          },
          {
            case: "{{json.reaction}} === 'x'",
            route: "reject"
          }
        ]
      }
    },
    {
      node: "HTTP Request",
      route: "approve",
      config: {
        method: "POST",
        url: "https://api.example.com/approvals/{{json.item.ts}}/approve",
        body: {
          approver: "{{json.user}}",
          timestamp: "{{json.event_ts}}"
        }
      }
    },
    {
      node: "Slack Message",
      route: "approve",
      config: {
        operation: "updateMessage",
        channelId: "{{json.item.channel}}",
        messageTs: "{{json.item.ts}}",
        message: "✅ Approved by {{json.userInfo.real_name}}"
      }
    },
    {
      node: "HTTP Request",
      route: "reject",
      config: {
        method: "POST",
        url: "https://api.example.com/approvals/{{json.item.ts}}/reject",
        body: {
          rejector: "{{json.user}}",
          timestamp: "{{json.event_ts}}"
        }
      }
    },
    {
      node: "Slack Message",
      route: "reject",
      config: {
        operation: "updateMessage",
        channelId: "{{json.item.channel}}",
        messageTs: "{{json.item.ts}}",
        message: "❌ Rejected by {{json.userInfo.real_name}}"
      }
    }
  ]
};

// Example 3: Support ticket creation from mentions
const ticketCreationWorkflow = {
  name: "Create Support Ticket",
  description: "Create tickets when bot is mentioned",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "app_mention",
      keywordFilter: "ticket, issue, bug",
    }
  },
  
  actions: [
    {
      node: "Code",
      config: {
        code: `
          // Extract ticket details from message
          const text = $input.item.json.text;
          const match = text.match(/ticket (.+)/i);
          const description = match ? match[1] : text;
          
          return {
            title: description.substring(0, 100),
            description: description,
            reporter: $input.item.json.user,
            channel: $input.item.json.channel,
            messageTs: $input.item.json.ts
          };
        `
      }
    },
    {
      node: "HTTP Request",
      config: {
        method: "POST",
        url: "https://api.example.com/tickets",
        body: {
          title: "{{json.title}}",
          description: "{{json.description}}",
          reporter: "{{json.reporter}}",
          source: "slack",
          metadata: {
            channel: "{{json.channel}}",
            messageTs: "{{json.messageTs}}"
          }
        }
      }
    },
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        threadTs: "{{json.messageTs}}",
        message: "✅ Ticket #{{json.ticketId}} created!\n\nView ticket: {{json.ticketUrl}}"
      }
    },
    {
      node: "Slack Message",
      config: {
        operation: "addReaction",
        channelId: "{{json.channel}}",
        messageTs: "{{json.messageTs}}",
        emojiName: "ticket"
      }
    }
  ]
};

// Example 4: Welcome new channel members
const welcomeWorkflow = {
  name: "Welcome New Members",
  description: "Send welcome message when someone joins a channel",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "member_joined_channel",
      channelFilter: "#general, #announcements",
      options: {
        includeUserInfo: true,
        includeChannelInfo: true
      }
    }
  },
  
  actions: [
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        messageType: "blocks",
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "Welcome to *{{json.channelInfo.name}}*, <@{{json.user}}>! 👋"
            }
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Channel Purpose:*\n{{json.channelInfo.purpose.value}}"
            }
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Quick Links:*\n• <https://example.com/wiki|Team Wiki>\n• <https://example.com/guidelines|Guidelines>\n• <https://example.com/faq|FAQ>"
            }
          }
        ]
      }
    },
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "{{json.user}}", // DM the user
        message: "Hi {{json.userInfo.real_name}}! 👋\n\nWelcome to the team! Here are some resources to get you started:\n\n• Team Handbook: https://example.com/handbook\n• Onboarding Checklist: https://example.com/onboarding\n• Meet the Team: https://example.com/team\n\nFeel free to reach out if you have any questions!"
      }
    }
  ]
};

// Example 5: Error monitoring and alerting
const errorMonitoringWorkflow = {
  name: "Error Monitoring",
  description: "Alert team when errors are posted to logs channel",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "message",
      channelFilter: "#logs, #errors",
      patternFilter: "^(ERROR|CRITICAL|FATAL):",
      ignoreBots: false, // Include bot messages from logging systems
    }
  },
  
  actions: [
    {
      node: "Code",
      config: {
        code: `
          // Parse error message
          const text = $input.item.json.text;
          const lines = text.split('\\n');
          const level = lines[0].match(/^(ERROR|CRITICAL|FATAL)/)?.[1] || 'ERROR';
          const message = lines[0].replace(/^(ERROR|CRITICAL|FATAL):\\s*/, '');
          const stackTrace = lines.slice(1).join('\\n');
          
          return {
            level,
            message,
            stackTrace,
            severity: level === 'CRITICAL' || level === 'FATAL' ? 'high' : 'medium',
            timestamp: $input.item.json.ts,
            channel: $input.item.json.channel
          };
        `
      }
    },
    {
      node: "HTTP Request",
      config: {
        method: "POST",
        url: "https://api.example.com/incidents",
        body: {
          title: "{{json.message}}",
          severity: "{{json.severity}}",
          source: "slack",
          details: "{{json.stackTrace}}"
        }
      }
    },
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "#incidents",
        messageType: "blocks",
        blocks: [
          {
            type: "header",
            text: {
              type: "plain_text",
              text: "🚨 {{json.level}} Alert"
            }
          },
          {
            type: "section",
            fields: [
              {
                type: "mrkdwn",
                text: "*Severity:*\n{{json.severity}}"
              },
              {
                type: "mrkdwn",
                text: "*Incident ID:*\n#{{json.incidentId}}"
              }
            ]
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Message:*\n```{{json.message}}```"
            }
          },
          {
            type: "actions",
            elements: [
              {
                type: "button",
                text: {
                  type: "plain_text",
                  text: "View Incident"
                },
                url: "{{json.incidentUrl}}",
                style: "primary"
              },
              {
                type: "button",
                text: {
                  type: "plain_text",
                  text: "View Logs"
                },
                url: "https://logs.example.com"
              }
            ]
          }
        ]
      }
    },
    {
      node: "Slack Message",
      condition: "{{json.severity}} === 'high'",
      config: {
        operation: "sendMessage",
        channel: "@oncall", // Alert on-call engineer
        message: "🚨 CRITICAL incident #{{json.incidentId}}\n\n{{json.message}}\n\nView: {{json.incidentUrl}}"
      }
    }
  ]
};

// Example 6: File processing workflow
const fileProcessingWorkflow = {
  name: "Process Uploaded Files",
  description: "Process CSV files uploaded to Slack",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "file_shared",
      channelFilter: "#data-uploads",
    }
  },
  
  actions: [
    {
      node: "HTTP Request",
      config: {
        method: "GET",
        url: "https://slack.com/api/files.info",
        headers: {
          Authorization: "Bearer {{$credentials.slack.accessToken}}"
        },
        qs: {
          file: "{{json.file_id}}"
        }
      }
    },
    {
      node: "Code",
      config: {
        code: `
          const file = $input.item.json.file;
          
          // Check if it's a CSV file
          if (!file.name.endsWith('.csv')) {
            throw new Error('Only CSV files are supported');
          }
          
          return {
            fileUrl: file.url_private,
            fileName: file.name,
            fileSize: file.size,
            uploader: file.user
          };
        `
      }
    },
    {
      node: "HTTP Request",
      config: {
        method: "GET",
        url: "{{json.fileUrl}}",
        headers: {
          Authorization: "Bearer {{$credentials.slack.accessToken}}"
        }
      }
    },
    {
      node: "Code",
      config: {
        code: `
          // Process CSV data
          const csv = $input.item.json.body;
          const lines = csv.split('\\n');
          const headers = lines[0].split(',');
          const rows = lines.slice(1).map(line => {
            const values = line.split(',');
            return headers.reduce((obj, header, i) => {
              obj[header.trim()] = values[i]?.trim();
              return obj;
            }, {});
          });
          
          return {
            fileName: $input.item.json.fileName,
            rowCount: rows.length,
            data: rows
          };
        `
      }
    },
    {
      node: "HTTP Request",
      config: {
        method: "POST",
        url: "https://api.example.com/data/import",
        body: {
          source: "{{json.fileName}}",
          data: "{{json.data}}"
        }
      }
    },
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "#data-uploads",
        message: "✅ File *{{json.fileName}}* processed successfully!\n\n• Rows imported: {{json.rowCount}}\n• Import ID: {{json.importId}}\n• Status: {{json.status}}"
      }
    }
  ]
};

// Example 7: Voting system with reactions
const votingWorkflow = {
  name: "Voting System",
  description: "Track votes via emoji reactions",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "reaction_added",
      channelFilter: "#polls",
      emojiFilter: "thumbsup, thumbsdown, heart, fire",
    }
  },
  
  actions: [
    {
      node: "HTTP Request",
      config: {
        method: "GET",
        url: "https://slack.com/api/reactions.get",
        headers: {
          Authorization: "Bearer {{$credentials.slack.accessToken}}"
        },
        qs: {
          channel: "{{json.item.channel}}",
          timestamp: "{{json.item.ts}}"
        }
      }
    },
    {
      node: "Code",
      config: {
        code: `
          // Count all reactions
          const message = $input.item.json.message;
          const reactions = message.reactions || [];
          
          const counts = reactions.reduce((acc, reaction) => {
            acc[reaction.name] = reaction.count;
            return acc;
          }, {});
          
          return {
            messageTs: message.ts,
            channel: $input.item.json.channel,
            thumbsup: counts.thumbsup || 0,
            thumbsdown: counts.thumbsdown || 0,
            heart: counts.heart || 0,
            fire: counts.fire || 0,
            total: Object.values(counts).reduce((a, b) => a + b, 0)
          };
        `
      }
    },
    {
      node: "Slack Message",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        threadTs: "{{json.messageTs}}",
        message: "📊 *Vote Update*\n\n👍 {{json.thumbsup}} | 👎 {{json.thumbsdown}} | ❤️ {{json.heart}} | 🔥 {{json.fire}}\n\nTotal votes: {{json.total}}"
      }
    }
  ]
};

// Example 8: Command bot with app mentions
const commandBotWorkflow = {
  name: "Command Bot",
  description: "Execute commands via bot mentions",
  
  trigger: {
    node: "Slack Trigger",
    config: {
      eventType: "app_mention",
    }
  },
  
  actions: [
    {
      node: "Code",
      config: {
        code: `
          // Parse command from message
          const text = $input.item.json.text;
          const match = text.match(/<@\\w+>\\s+(\\w+)\\s*(.*)/);
          
          if (!match) {
            return {
              command: 'help',
              args: []
            };
          }
          
          return {
            command: match[1].toLowerCase(),
            args: match[2] ? match[2].split(' ') : [],
            channel: $input.item.json.channel,
            user: $input.item.json.user,
            ts: $input.item.json.ts
          };
        `
      }
    },
    {
      node: "Switch",
      config: {
        conditions: [
          { case: "{{json.command}} === 'status'", route: "status" },
          { case: "{{json.command}} === 'deploy'", route: "deploy" },
          { case: "{{json.command}} === 'rollback'", route: "rollback" },
          { case: "{{json.command}} === 'help'", route: "help" }
        ],
        default: "unknown"
      }
    },
    {
      node: "HTTP Request",
      route: "status",
      config: {
        method: "GET",
        url: "https://api.example.com/status"
      }
    },
    {
      node: "Slack Message",
      route: "status",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        threadTs: "{{json.ts}}",
        messageType: "blocks",
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*System Status*"
            }
          },
          {
            type: "section",
            fields: [
              { type: "mrkdwn", text: "*API:*\n✅ Healthy" },
              { type: "mrkdwn", text: "*Database:*\n✅ Healthy" },
              { type: "mrkdwn", text: "*Cache:*\n✅ Healthy" },
              { type: "mrkdwn", text: "*Queue:*\n✅ Healthy" }
            ]
          }
        ]
      }
    },
    {
      node: "Slack Message",
      route: "help",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        threadTs: "{{json.ts}}",
        message: "*Available Commands:*\n\n• `@bot status` - Check system status\n• `@bot deploy <env>` - Deploy to environment\n• `@bot rollback <env>` - Rollback deployment\n• `@bot help` - Show this help"
      }
    },
    {
      node: "Slack Message",
      route: "unknown",
      config: {
        operation: "sendMessage",
        channel: "{{json.channel}}",
        threadTs: "{{json.ts}}",
        message: "❌ Unknown command: `{{json.command}}`\n\nType `@bot help` for available commands."
      }
    }
  ]
};

module.exports = {
  helpBotWorkflow,
  approvalWorkflow,
  ticketCreationWorkflow,
  welcomeWorkflow,
  errorMonitoringWorkflow,
  fileProcessingWorkflow,
  votingWorkflow,
  commandBotWorkflow
};
