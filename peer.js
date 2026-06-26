const net = require('net');
const torrentParser = require('./torrent-parser');

function buildHandshake(torrent, peerId) {
    const buf = Buffer.alloc(68);

    // pstrlen
    buf.writeUInt8(19, 0);

    // pstr
    buf.write('BitTorrent protocol', 1);

    // reserved bytes
    buf.fill(0, 20, 28);

    // info hash
    torrentParser.infoHash(torrent).copy(buf, 28);

    // peer id
    peerId.copy(buf, 48);

    return buf;
}

function handshake(peer, torrent, peerId) {
    return new Promise((resolve, reject) => {
        const socket = net.createConnection(peer.port, peer.ip);

        socket.on('connect', () => {
            const msg = buildHandshake(torrent, peerId);
            socket.write(msg);
        });

        socket.on('data', (data) => {
            console.log("\n🔥 HANDSHAKE RESPONSE:");
            console.log(data);

            socket.destroy();
            resolve(data);
        });

        socket.on('error', reject);
    });
}

module.exports = { handshake };