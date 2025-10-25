import fs from 'fs';
import config from '../config/index.js';
import { scanPackage, buildSlackMessage } from '../services/osvService.js';
import { sendDM } from '../services/slackService.js';
import { loadState, saveState } from './stateStore.js';

/** Read dependencies + devDependencies into a flat map { pkg: version } */
function readDeps(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const pkg = JSON.parse(raw);
  return {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {})
  };
}

function diffDeps(prevMap, nextMap) {
  const updates = [];
  for (const [name, ver] of Object.entries(nextMap)) {
    if (!(name in prevMap) || prevMap[name] !== ver) {
      updates.push({ name, version: ver });
    }
  }
  return updates;
}

export async function pollOnce(state) {
  const current = readDeps(config.packageFilePath);
  // const updates = diffDeps(state.packages || {}, current);
  const updates = Object.entries(current).map(([name, version]) => ({ name, version }));

  for (const { name, version } of updates) {
    console.log(`🔍 Scanning ${name}@${version}`);
    const vulns = await scanPackage(name, version);
    const message = buildSlackMessage({ name, version, vulns });
    await sendDM(config.slackUserId, message);
  }
  // Persist latest snapshot regardless
  state.packages = current;
  saveState(config.stateFilePath, state);
}

export function startPolling() {
  let state = loadState(config.stateFilePath);
  console.log(`🕒 Polling every ${config.pollInterval}ms. Watching: ${config.packageFilePath}`);
  // Run immediately once
  pollOnce(state).catch(e => console.error('Initial poll error:', e));
  // Then at interval
  setInterval(() => {
    pollOnce(state).catch(e => console.error('Poll error:', e));
  }, config.pollInterval);
}