/**
 * Slack Custom Node Package
 * 
 * This package provides Slack integration for Node-Drop
 * Includes: Slack Message node, Slack OAuth2 credential, and Slack OAuth provider
 */

const SlackMessageNode = require("./nodes/SlackMessage.node");
const SlackNode = require("./nodes/slack.node");
const SlackToolNode = require("./nodes/SlackTool.node");
const SlackCredentials = require("./credentials/slack.credentials");
const SlackOAuth2Credentials = require("./credentials/SlackOAuth2.credentials");
const SlackOAuthProvider = require("./oauth/SlackOAuthProvider");

module.exports = {
  nodes: [SlackMessageNode, SlackNode, SlackToolNode],
  credentials: [SlackCredentials, SlackOAuth2Credentials],
  oauthProviders: [SlackOAuthProvider],
};
