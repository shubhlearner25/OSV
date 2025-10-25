import fs from 'fs';

export function loadState(stateFilePath) {
  try {
    if (fs.existsSync(stateFilePath)) {
      const raw = fs.readFileSync(stateFilePath, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('⚠️  Could not read state file:', e.message);
  }
  return { packages: {} };
}

export function saveState(stateFilePath, state) {
  try {
    fs.writeFileSync(stateFilePath, JSON.stringify(state, null, 2));
  } catch (e) {
    console.warn('⚠️  Could not write state file:', e.message);
  }
}