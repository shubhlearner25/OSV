import config from './config/index.js';
import { startPolling } from './utils/poller.js';

console.log('🚀 OSV → Slack integration starting...');
if (!config.slackToken || !config.slackUserId) {
  console.warn('⚠️  SLACK_BOT_TOKEN and/or SLACK_USER_ID are not set. Messages will fail.');
}
startPolling();