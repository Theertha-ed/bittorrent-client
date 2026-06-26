const fs = require('fs');
const bencode = require('bencode');
const crypto = require('crypto');

function open(filepath) {
    return bencode.decode(
        fs.readFileSync(filepath)
    );
}

function infoHash(torrent) {
    const info =
        bencode.encode(torrent.info);

    return crypto
        .createHash('sha1')
        .update(info)
        .digest();
}

module.exports = {
    open,
    infoHash
};