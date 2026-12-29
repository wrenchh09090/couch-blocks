// Play over your own Wi-Fi, no internet needed: run `node server.js`,
// then open the printed address on both devices.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const PORT = process.env.PORT || 8080;
const FILES = { '/': ['index.html', 'text/html'], '/game.js': ['game.js', 'text/javascript'] };
const peers = new Map(); // id -> { res, presence, at }

const tellAll = () => {
  const list = [...peers].map(([peer, p]) => ({ peer, presence: p.presence }));
  for (const p of peers.values()) p.res.write(`data: ${JSON.stringify(list)}\n\n`);
};
// Devices report in every 4 s; one that walked out of Wi-Fi range never closes its connection.
setInterval(() => { for (const p of peers.values()) if (Date.now() - p.at > 12000) p.res.destroy(); }, 4000);

http.createServer((req, res) => {
  const [route, query] = req.url.split('?');
  const id = new URLSearchParams(query).get('id');
  if (route === '/events' && id) {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    peers.set(id, { res, presence: {}, at: Date.now() });
    res.on('close', () => { if (peers.get(id)?.res === res) { peers.delete(id); tellAll(); } });
    tellAll();
  } else if (route === '/presence' && req.method === 'POST' && peers.has(id)) {
    const peer = peers.get(id);
    let body = '';
    req.on('data', d => { body += d; if (body.length > 4096) req.destroy(); });
    req.on('end', () => {
      try { peer.presence = Object(JSON.parse(body)); } catch { return res.writeHead(400).end(); }
      peer.at = Date.now();
      res.writeHead(204).end();
      tellAll();
    });
  } else if (FILES[route]) {
    const [file, type] = FILES[route];
    res.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-cache' });
    fs.createReadStream(path.join(__dirname, file)).pipe(res);
  } else res.writeHead(404).end();
}).listen(PORT, () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal);
  console.log('Open this on both devices (same Wi-Fi):');
  for (const { address } of ips) console.log(`  http://${address}:${PORT}`);
});
