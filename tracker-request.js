const http = require('http');
const https = require('https');
const torrentParser = require('./torrent-parser');

function encode(buf) {
    return Array.from(buf)
        .map(b => '%' + b.toString(16).padStart(2, '0'))
        .join('');
}

function buildUrl(torrent, peerId, port = 6881) {
    const urlObj = new URL(torrent.announce.toString());
    const infoHash = torrentParser.infoHash(torrent);

    const params = new URLSearchParams();

    params.append('info_hash', encode(infoHash));
    params.append('peer_id', encode(peerId));
    params.append('port', port);
    params.append('uploaded', 0);
    params.append('downloaded', 0);
    params.append('left', torrent.info.length);
    params.append('compact', 1);

    return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}?${params.toString()}`;
}

function getPeers(torrent, peerId, callback) {
    const urlObj = new URL(torrent.announce.toString());
    const requestUrl = buildUrl(torrent, peerId);

    const lib = urlObj.protocol === 'https:' ? https : http;

    lib.get(requestUrl, (res) => {
        const chunks = [];

        res.on('data', c => chunks.push(c));

        res.on('end', () => {
            callback(Buffer.concat(chunks));
        });

    }).on('error', err => {
        console.log("Tracker error:", err.message);
    });
}

module.exports = { getPeers };