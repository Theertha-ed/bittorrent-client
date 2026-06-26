const downloadedPieces = new Set();
const torrentParser = require('./torrent-parser');
const util = require('./util');
const peerClient = require('./peer-client');
const messages = require('./message');
const FileManager = require('./file-manager');

function getPieceFromBitfield(bitfield) {
  for (let i = 0; i < 8; i++) {
    if (bitfield[0] & (1 << (7 - i))) {
      return i;
    }
  }
  return -1;
}

const torrent = torrentParser.open('sample.torrent');
const peerId = util.genPeerId();
const infoHash = torrentParser.infoHash(torrent);

const fileManager = new FileManager(4);

console.log("Starting BitTorrent core...");

const peers = [
  { ip: "127.0.0.1", port: 9000 },
  { ip: "127.0.0.1", port: 9001 },
  { ip: "127.0.0.1", port: 9002 },
  { ip: "127.0.0.1", port: 9003 }
];

(async () => {

  for (const peer of peers) {

    try {

      const socket = await peerClient.connect(
        peer,
        infoHash,
        peerId
      );

      let buffer = Buffer.alloc(0);

      socket.on('data', (data) => {
        console.log("RAW DATA:", data);

        buffer = Buffer.concat([buffer, data]);

        while (buffer.length >= 4) {

          const length = buffer.readUInt32BE(0);

          // Keep Alive
          if (length === 0) {
            buffer = buffer.slice(4);
            continue;
          }

          if (buffer.length < length + 4) {
            return;
          }

          const message = buffer.slice(4, 4 + length);
          const id = message.readUInt8(0);

          // ---------------- BITFIELD ----------------
          if (id === 5) {

            const bitfield = message.slice(1);

            console.log(`Peer ${peer.port} bitfield:`, bitfield);

            const ownedPiece = getPieceFromBitfield(bitfield);

            socket.pieceOwned = ownedPiece;

            console.log(`Peer ${peer.port} owns piece ${ownedPiece}`);

            socket.write(messages.buildInterested());

            console.log("Sent: interested");
          }

          // ---------------- UNCHOKE ----------------
          else if (id === 1) {

            console.log("Received: unchoke");

            if (socket.pieceOwned === undefined || socket.pieceOwned === -1) {
              buffer = buffer.slice(4 + length);
              continue;
            }

            const request = messages.buildRequest(
              socket.pieceOwned,
              0,
              16384
            );

            socket.write(request);

            console.log(`Sent: request piece ${socket.pieceOwned}`);
          }

          // ---------------- PIECE ----------------
          else if (id === 7) {

            const pieceIndex = message.readUInt32BE(1);
            const begin = message.readUInt32BE(5);
            const block = message.slice(9);

            if (downloadedPieces.has(pieceIndex)) {
              buffer = buffer.slice(4 + length);
              continue;
            }

            console.log("Received piece:", pieceIndex);
            downloadedPieces.add(pieceIndex);

            fileManager.savePiece(pieceIndex, block);

            console.log(`Piece ${pieceIndex} saved \u2714`);

            console.log("Downloaded pieces:", [...downloadedPieces]);

            if (downloadedPieces.size === 4) {

              console.log("All pieces received \u2714");

              fileManager.buildFile("output.dat");

              console.log("\u2705 Download complete");

              socket.end();
            }
          }
          buffer = buffer.slice(4 + length);
        }
      });

      socket.once('error', (err) => {
        console.error(`Socket error with peer ${peer.port}:`, err.message);
      });

    } catch (err) {
      console.error(`Failed to connect to peer ${peer.port}:`, err.message);
    }
  }

})();