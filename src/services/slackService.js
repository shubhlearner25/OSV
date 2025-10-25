import { WebClient } from '@slack/web-api';
import config from '../config/index.js';

const client = new WebClient(config.slackToken);

/**
 * Open (or find) a DM channel with a user and send a message.
 * This is more reliable than posting directly to a user ID.
 */
export async function sendDM(userId, text) {
  try {
    const open = await client.conversations.open({ users: userId });
    const channel = open?.channel?.id;
    if (!channel) {
      throw new Error('Failed to open DM channel');
    }
    if (!userId) {
  console.error("No Slack user ID provided!");
  return;
}
    await client.chat.postMessage({ channel, text });
    console.log('Slack DM sent');
  } catch (err) {
    console.error(' Slack DM failed:', err.message);
  }
}