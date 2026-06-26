function parsePeers(buffer) {
    const peers = [];

    if (!buffer || buffer.length < 6) return peers;

    let offset = 0;

    while (offset + 6 <= buffer.length) {
        const ip = `${buffer[offset]}.${buffer[offset+1]}.${buffer[offset+2]}.${buffer[offset+3]}`;
        const port = buffer.readUInt16BE(offset + 4);

        peers.push({ ip, port });
        offset += 6;
    }

    return peers;
}

module.exports = { parsePeers };