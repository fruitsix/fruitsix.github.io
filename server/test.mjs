// 用 Cloudflare 官方的本機模擬器測試轉送伺服器
import { Miniflare } from 'miniflare';import WebSocket from 'ws';import assert from 'node:assert';
const mf = new Miniflare({ modules: true, scriptPath: 'src/index.js', compatibilityDate: '2025-06-01', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, bindings: { ALLOW_ORIGINS: 'https://ok.test' } });
const base = (await mf.ready).href.replace('http', 'ws');
const open = (room, origin = 'https://ok.test') => new Promise((res, rej) => { const w = new WebSocket(base + 'r/' + room, { origin }); w.got = []; w.on('message', m => w.got.push(m.toString())); w.on('open', () => res(w)); w.on('error', rej) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const a = await open('zz6-aaaa'), b = await open('zz6-aaaa'), c = await open('zz6-bbbb');
a.send('hello'); await wait(200);
assert.deepEqual([a.got, b.got, c.got], [[], ['hello'], []]); console.log('✓ 只轉給同房間的對方');
a.send('ping'); await wait(100); assert.deepEqual(a.got, ['pong']); assert.equal(b.got.length, 1); console.log('✓ 心跳不會轉給對方');
await assert.rejects(open('zz6-aaaa', 'https://bad.test')); console.log('✓ 擋掉別的網站');
b.got.length = 0; for (let i = 0; i < 200; i++) a.send('x' + i); await wait(300); assert.ok(b.got.length <= 80, String(b.got.length)); console.log('✓ 洗訊息會被限制，只轉了', b.got.length);
const cl = new Promise(r => c.on('close', r)); c.send('y'.repeat(5000)); assert.equal(await cl, 1009); console.log('✓ 太大的訊息直接斷線');
const more = []; for (let i = 0; i < 4; i++) more.push(await open('zz6-aaaa')); await assert.rejects(open('zz6-aaaa')); console.log('✓ 房間滿了會擋');
more[0].close(); await wait(200); (await open('zz6-aaaa')).close(); console.log('✓ 有人離開就空出位置');
for (const w of [a, b, ...more]) w.terminate(); await mf.dispose(); console.log('全部通過'); process.exit(0);
