// 六捲咩疊疊消的連線轉送：同一個房間的人互相轉送訊息，不儲存任何內容。
import { DurableObject } from 'cloudflare:workers';

const MAX_PEOPLE = 6;      // 一間房最多幾條連線（含還沒斷乾淨的舊連線）
const MAX_BYTES = 4096;    // 一則訊息最大
const RATE = 40;           // 每秒最多幾則

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/') return new Response('ok');
    const m = url.pathname.match(/^\/r\/([a-z0-9-]{3,24})$/);
    if (!m) return new Response('not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('need websocket', { status: 426 });
    const allow = (env.ALLOW_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (allow.length && !allow.includes(req.headers.get('Origin') || '')) return new Response('forbidden', { status: 403 });
    return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX_PEOPLE) return new Response('full', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_BYTES) return ws.close(1009, 'too big');
    const now = Date.now(), r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t >= 1000) { r.t = now; r.n = 0; }
    r.n++; this.rate.set(ws, r);
    if (r.n > RATE) return;
    for (const o of this.ctx.getWebSockets()) if (o !== ws) try { o.send(msg); } catch {}
  }
  webSocketClose(ws, code) { try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch {} }
  webSocketError(ws) { try { ws.close(1011); } catch {} }
}
