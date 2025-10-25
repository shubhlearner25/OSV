import dotenv from 'dotenv';
dotenv.config();

function requireEnv(name) {
  const val = process.env[name];
  if (!val || val.trim() === '') {
    console.warn(`⚠️  Missing env: ${name}`);
  }
  return val;
}

function getOsvApiUrl() {
  let url = process.env.OSV_API_URL || 'https://api.osv.dev/v1/query';
  if (!url.endsWith('/v1/query')) {
    url = url.replace(/\/+$/, '') + '/v1/query';
  }
  return url;
}


const config = {
  slackToken: requireEnv('SLACK_BOT_TOKEN'),
  slackUserId: requireEnv('SLACK_USER_ID'),
  packageFilePath: process.env.PACKAGE_FILE_PATH || './package.json',
  osvApiUrl: getOsvApiUrl(),
  pollInterval: Number(process.env.POLL_INTERVAL || 30000),
  stateFilePath: process.env.STATE_FILE_PATH || '.osv-state.json'
};

export default config;
