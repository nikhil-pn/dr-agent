import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
// Smoke test for the remote MCP endpoint: node test-http.mjs [url]  (default: the live site)
const url = process.argv[2] || 'https://dragent.exprmnts.fun/api/mcp';
const c = new Client({ name: 'http-smoke', version: '1.0.0' });
await c.connect(new StreamableHTTPClientTransport(new URL(url)));
console.log('server', c.getServerVersion()?.name, 'protocol ok');
const { tools } = await c.listTools();
console.log('tools', tools.map((t) => t.name).join(','));
let r = await c.callTool({ name: 'get_licence', arguments: { handle: 'niansxx.ai' } });
console.log('get_licence', JSON.parse(r.content[0].text).class);
r = await c.callTool({ name: 'get_today_drill', arguments: {} });
console.log('drill untrusted', JSON.parse(r.content[0].text).brief.untrusted);
r = await c.callTool({ name: 'next_step', arguments: { address: '0x000000000000000000000000000000000000dEaD' } });
console.log('next_step', JSON.parse(r.content[0].text).error);
r = await c.callTool({ name: 'get_stats', arguments: {} });
console.log('drivers', JSON.parse(r.content[0].text).drivers);
await c.close();
