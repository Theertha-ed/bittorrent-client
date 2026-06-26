const net = require('net');

const PORT = Number(process.argv[2]) || 9000;

const PIECES = [
  Buffer.from("This "),
  Buffer.from("is "),
  Buffer.from("a "),
  Buffer.from("torrent!")
];

const PEER_PIECE = {
  9000: 0,
  9001: 1,
  9002: 2,
  9003: 3
};

function createHandshakeResponse() {
  const buf = Buffer.alloc(68);

  buf.writeUInt8(19, 0);
  buf.write("BitTorrent protocol", 1);

  Buffer.alloc(8).copy(buf, 20);

  // Accept any info hash for testing
  Buffer.alloc(20).copy(buf, 28);

  Buffer.from("-FAKEP-123456789012").copy(buf, 48);

  return buf;
}

const server = net.createServer((socket) => {
  console.log(`[${PORT}] Peer connected`);

  let buffer = Buffer.alloc(0);
  let handshakeDone = false;

  socket.on('data', (data) => {
    buffer = Buffer.concat([buffer, data]);

    // ================= HANDSHAKE =================
    if (!handshakeDone) {

      if (buffer.length < 68) return;

      const handshake = buffer.slice(0, 68);
      buffer = buffer.slice(68);

      const pstrlen = handshake.readUInt8(0);
      const pstr = handshake
        .slice(1, 1 + pstrlen)
        .toString();

      if (pstr !== "BitTorrent protocol") {
        console.log("Invalid protocol");
        socket.destroy();
        return;
      }

      console.log(`[${PORT}] Handshake received`);

      socket.write(createHandshakeResponse());

      // Send bitfield
      const bitfield = Buffer.alloc(1);

      const pieceOwned = PEER_PIECE[PORT];

      bitfield[0] = 1 << (7 - pieceOwned);

      console.log(
        `[${PORT}] Bitfield:`,
        bitfield
      );

      const bitfieldMsg = Buffer.alloc(
        5 + bitfield.length
      );

      bitfieldMsg.writeUInt32BE(
        1 + bitfield.length,
        0
      );

      bitfieldMsg.writeUInt8(5, 4);

      bitfield.copy(bitfieldMsg, 5);

      socket.write(bitfieldMsg);

      console.log(
        `[${PORT}] Sent handshake + bitfield`
      );

      handshakeDone = true;
    }

    // ================= NORMAL MESSAGES =================
    while (buffer.length >= 4) {

      const length =
        buffer.readUInt32BE(0);

      if (length === 0) {
        buffer = buffer.slice(4);
        continue;
      }

      if (buffer.length < length + 4) {
        return;
      }

      const id = buffer.readUInt8(4);

      // ---------- INTERESTED ----------
      if (id === 2) {

        console.log(
          `[${PORT}] Client interested`
        );

        const unchoke = Buffer.alloc(5);

        unchoke.writeUInt32BE(1, 0);
        unchoke.writeUInt8(1, 4);

        socket.write(unchoke);

        console.log(
          `[${PORT}] Sent UNCHOKE`
        );
      }

      // ---------- REQUEST ----------
      else if (id === 6) {

        const pieceIndex =
          buffer.readUInt32BE(5);

        console.log(
          `[${PORT}] Requested piece ${pieceIndex}`
        );

        if (
          pieceIndex !== PEER_PIECE[PORT]
        ) {
          console.log(
            `[${PORT}] I do not own piece ${pieceIndex}`
          );

          buffer = buffer.slice(
            length + 4
          );

          continue;
        }

        const block =
          PIECES[pieceIndex];

        const piece = Buffer.alloc(
          13 + block.length
        );

        piece.writeUInt32BE(
          9 + block.length,
          0
        );

        piece.writeUInt8(7, 4);

        piece.writeUInt32BE(
          pieceIndex,
          5
        );

        piece.writeUInt32BE(
          0,
          9
        );

        block.copy(piece, 13);

        socket.write(piece);

        console.log(
          `[${PORT}] Sent piece ${pieceIndex}`
        );
      }

      buffer = buffer.slice(
        length + 4
      );
    }
  });

  socket.on('end', () => {
    console.log(
      `[${PORT}] Peer disconnected`
    );
  });

  socket.on('error', (err) => {
    console.log(
      `[${PORT}] Error:`,
      err.message
    );
  });
});

server.listen(PORT, () => {
  console.log(
    `Fake peer running on port ${PORT}`
  );
});