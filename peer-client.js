const net = require('net');

function createHandshake(infoHash, peerId) {
  const buf = Buffer.alloc(68);

  buf.writeUInt8(19, 0);
  buf.write("BitTorrent protocol", 1);

  Buffer.alloc(8).copy(buf, 20);

  infoHash.copy(buf, 28);
  peerId.copy(buf, 48);

  return buf;
}

function connect(peer, infoHash, peerId) {

  return new Promise((resolve, reject) => {

    const socket = net.connect(
      peer.port,
      peer.ip
    );

    socket.once('connect', () => {

      console.log("Connected to peer");

      socket.write(
        createHandshake(
          infoHash,
          peerId
        )
      );
    });

    socket.once('data', (data) => {

      if (data.length < 68) {
        reject(
          new Error(
            "Invalid handshake"
          )
        );
        return;
      }

      console.log(
        "Handshake received from peer"
      );

      // Push any extra bytes (bitfield)
      const remaining =
        data.slice(68);

      resolve(socket);

      if (remaining.length > 0) {
        setImmediate(() => {
          socket.emit(
            'data',
            remaining
          );
        });
      }
    });

    socket.once(
      'error',
      reject
    );
  });
}

module.exports = { connect };