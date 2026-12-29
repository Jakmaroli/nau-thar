// The small part of WebSocket that a call needs, so the server still has no dependencies. RFC 6455: text and binary messages, ping and close.
import { createHash } from 'node:crypto';

const MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', BIGGEST = 1 << 20;
function frame(kind, data) {
  const n = data.length, head = n < 126 ? Buffer.from([0x80 | kind, n]) : n < 65536 ? Buffer.from([0x80 | kind, 126, n >> 8, n & 255]) : Buffer.alloc(10);
  if (n >= 65536) { head[0] = 0x80 | kind; head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([head, data]);
}
// Answers a browser that asks for a WebSocket. on: { message(data, isText), close() }. Gives { send(textOrBytes), close() }.
export function accept(req, socket, on) {
  const key = req.headers['sec-websocket-key'];
  if (String(req.headers.upgrade).toLowerCase() !== 'websocket' || req.headers['sec-websocket-version'] !== '13' || !/^[\w+/]{22}==$/.test(key || '')) { socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); return null; }
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(key + MAGIC).digest('base64')}\r\n\r\n`);
  socket.setNoDelay(true);
  let rest = Buffer.alloc(0), parts = [], kind = 0, over = false;
  const end = () => { if (over) return; over = true; socket.destroy(); on.close(); };
  const line = {
    get open() { return !over; },
    send(data) { if (!over && !socket.destroyed && socket.writableLength < BIGGEST) socket.write(typeof data === 'string' ? frame(1, Buffer.from(data)) : frame(2, data)); },
    close() { if (over) return; over = true; socket.end(frame(8, Buffer.from([3, 232]))); on.close(); },
  };
  socket.on('error', end).on('close', end).on('data', (chunk) => {
    rest = rest.length ? Buffer.concat([rest, chunk]) : chunk;
    while (!over && rest.length >= 2) {
      const op = rest[0] & 15, last = rest[0] & 128;
      let n = rest[1] & 127, at = 2;
      // a browser always masks what it sends
      if (!(rest[1] & 128)) return end();
      if (n === 126) { if (rest.length < 4) return; n = rest.readUInt16BE(2); at = 4; }
      else if (n === 127) return end();
      if (rest.length < at + 4 + n) return;
      const mask = rest.subarray(at, at + 4), data = Buffer.from(rest.subarray(at + 4, at + 4 + n));
      rest = rest.subarray(at + 4 + n);
      for (let i = 0; i < n; i++) data[i] ^= mask[i & 3];
      if (op === 8) { line.close(); return; }
      if (op === 9) { socket.write(frame(10, data)); continue; }
      if (op === 10) continue;
      if (op) { kind = op; parts = []; }
      parts.push(data);
      if (parts.reduce((k, p) => k + p.length, 0) > BIGGEST) return end();
      if (last) { const all = parts.length > 1 ? Buffer.concat(parts) : data; parts = []; on.message(all, kind === 1); }
    }
  });
  return line;
}
