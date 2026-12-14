// Tests for geo_location_checker scripts ($environment.params support since Quantumult X build 955+).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const cases = [
  {
    file: 'Scripts/IP_API.js',
    body: { countryCode: 'US', country: 'United States', city: 'Los Angeles', org: 'Cloudflare', as: 'AS13335', query: '1.1.1.1', timezone: 'America/Los_Angeles', lat: 34.05, lon: -118.24 },
  },
  {
    file: 'Scripts/IPCheck.js',
    body: { countryCode: 'US', country: 'United States', city: 'San Jose', org: 'Cloudflare', ipName: 'one.one.one.one', query: '1.1.1.1' },
  },
  {
    file: 'Scripts/IPConfig.js',
    body: { country_iso: 'JP', country: 'Japan', city: 'Tokyo', asn: 'AS13335', asn_org: 'Cloudflare', ip: '1.0.0.1' },
  },
  {
    file: 'Scripts/IPCustom.js',
    body: { country: 'Singapore', city: 'Singapore', isp: 'Cloudflare', ipType: 'Business', query: '1.1.1.1' },
  },
  {
    file: 'Scripts/IPInfo.js',
    body: { country_code: 'HK', country_name: 'Hong Kong', city: 'Central', continent_name: 'Asia', type: 'ipv4', ip: '8.8.8.8' },
  },
  {
    file: 'Scripts/IP_bili.js',
    body: { data: { country: '香港', province: '香港', isp: 'Cloudflare', addr: '1.1.1.1', latitude: '22.3', longitude: '114.2', timezone: 'Asia/Hong_Kong' } },
  },
  {
    file: 'Scripts/IP_bili_cn.js',
    body: { data: { country: '日本', province: '东京', isp: 'NTT', addr: '2.2.2.2', latitude: '35.7', longitude: '139.7', timezone: 'Asia/Tokyo' } },
  },
];

function runScript(file, body, env) {
  const code = fs.readFileSync(file, 'utf8');
  let out;
  const ctx = {
    $response: { statusCode: 200, body: JSON.stringify(body) },
    $done: (r) => { out = r; },
    console: { log: () => {} },
  };
  if (env !== undefined) ctx.$environment = env;
  vm.runInNewContext(code, ctx, { timeout: 2000 });
  return out;
}

for (const c of cases) {
  const withEnv = runScript(c.file, c.body, { params: 'HK-HY2-01' });
  assert.ok(withEnv && typeof withEnv.subtitle === 'string', c.file + ' returned invalid result');
  assert.ok(withEnv.subtitle.startsWith('HK-HY2-01 · '), c.file + ' missing $environment.params prefix: ' + withEnv.subtitle);

  const withoutEnv = runScript(c.file, c.body, undefined);
  assert.ok(withoutEnv && typeof withoutEnv.subtitle === 'string', c.file + ' failed without $environment');
  assert.ok(!withoutEnv.subtitle.startsWith('HK-HY2-01'), c.file + ' unexpected prefix without $environment');
}

console.log('geo_location_checker tests passed (' + cases.length + ' scripts)');
