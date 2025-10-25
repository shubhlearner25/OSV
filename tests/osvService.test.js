import { cleanVersion, buildSlackMessage } from '../src/services/osvService.js';

test('cleanVersion removes leading range symbols', () => {
  expect(cleanVersion('^1.2.3')).toBe('1.2.3');
  expect(cleanVersion('~4.5.6')).toBe('4.5.6');
  expect(cleanVersion('1.2.3')).toBe('1.2.3');
});

test('buildSlackMessage no vulns', () => {
  const msg = buildSlackMessage({ name: 'lodash', version: '4.17.21', vulns: [] });
  expect(msg).toMatch(/free from vulnerabilities/);
});