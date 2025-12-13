/**
 * Slack Custom Node Package
 * 
 * This package provides Slack integration for Node-Drop
 * Includes: Slack Message node, Slack Trigger node, Slack OAuth2 credential, and Slack OAuth provider
 */

const SlackTriggerNode = require("./nodes/SlackTrigger.node.js");
const SlackMessageNode = require("./nodes/Slack.node.js");
const SlackToolNode = require("./nodes/SlackTool.node.js");
const SlackCredentials = require("./credentials/slack.credentials");
const SlackOAuth2Credentials = require("./credentials/SlackOAuth2.credentials");
const SlackOAuthProvider = require("./oauth/SlackOAuthProvider");

module.exports = {
  nodes: [SlackMessageNode, SlackTriggerNode, SlackToolNode],
  credentials: [SlackCredentials, SlackOAuth2Credentials],
  oauthProviders: [SlackOAuthProvider],
};
