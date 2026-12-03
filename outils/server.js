const http = require('http'), fs = require('fs'), path = require('path');
const aedes = require('aedes')();
// NO_RETAIN=1 imite un broker public qui ne garde pas les messages retenus.
if (process.env.NO_RETAIN) aedes.authorizePublish = (client, packet, cb) => { packet.retain = false; cb(null); };
const { WebSocketServer, createWebSocketStream } = require('ws');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(p, (err, buf) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(buf); });
});
const wss = new WebSocketServer({ server, path: '/mqtt' });
wss.on('connection', (ws) => aedes.handle(createWebSocketStream(ws)));
server.listen(8080, () => console.log('listening 8080'));
