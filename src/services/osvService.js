import axios from 'axios';
import config from '../config/index.js';

/**
 * Normalize versions like ^1.2.3 or ~4.5.6 to plain semver "1.2.3".
 */
export function cleanVersion(ver) {
  if (typeof ver !== 'string') return ver;
  return ver.replace(/^[^\d]*/, ''); // remove ^, ~, etc.
}

/**
 * Call OSV API to scan a given npm package & version.
 */
export async function scanPackage(name, versionRaw) {
  const version = cleanVersion(versionRaw);
  try {
    const { data } = await axios.post(
      config.osvApiUrl,
      {
        package: { name, ecosystem: 'npm' },
        version
      },
      { timeout: 15000 }
    );

    return data?.vulns || [];
  } catch (err) {
    console.error(`❌ OSV scan error for ${name}@${version}:`, err.message);
    return [];
  }
}

/**
 * Extract fixed versions from OSV vulnerability object.
 */
export function getFixedVersions(vuln) {
  const fixed = new Set();
  if (Array.isArray(vuln.affected)) {
    for (const aff of vuln.affected) {
      if (Array.isArray(aff.ranges)) {
        for (const r of aff.ranges) {
          if (Array.isArray(r.events)) {
            for (const e of r.events) {
              if (e.fixed) fixed.add(e.fixed);
            }
          }
        }
      }
      if (Array.isArray(aff.versions)) {
        for (const v of aff.versions) fixed.add(v);
      }
    }
  }
  return [...fixed];
}

/**
 * Build a Slack-friendly message for the package scan result.
 */
export function buildSlackMessage({ name, version, vulns }) {
  const ts = new Date().toISOString();

  // No vulnerabilities found
  if (!vulns || vulns.length === 0) {
    return `✅ *${name}@${version}* is free from vulnerabilities.\n🕒 Scanned at: ${ts}`;
    console.log("OSV API response:", JSON.stringify(data, null, 2));

  }

  // Vulnerabilities found
  const lines = [
    `🚨 *${name}@${version}* — Found ${vulns.length} vulnerability(ies):`
  ];

  for (const v of vulns) {
    const fixes = getFixedVersions(v);
    const fixText = fixes.length
      ? ` 💡 *Fixed in:* ${fixes.slice(0, 3).join(', ')}`
      : '';

    lines.push(`• *${v.id || 'UNKNOWN'}* — ${v.summary || 'No summary'}${fixText}`);
  }

  lines.push(`🕒 Scanned at: ${ts}`);
  return lines.join('\n');
}
