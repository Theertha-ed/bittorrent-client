const crypto = require('crypto');

const pieceHashes = [
  "019dbc85609d7bdffbb1a45d28547ba8f9bef0d8",
  "6afe7f4aed73eeb4114e4658f038cd09c9732a0a",
  "9384a39d69d104db5d1db7ccceae2ce0cb6c01c2",
  "32513a2198a0d9cc51644b2facf4ed5802aa6c6e"
];

function verifyPiece(index, data) {

  const hash = crypto
    .createHash('sha1')
    .update(data)
    .digest('hex');

  console.log("Expected:", pieceHashes[index]);
  console.log("Actual  :", hash);

  return hash === pieceHashes[index];
}

module.exports = {
  verifyPiece
};