const crypto = require('crypto');

const pieces = [
  Buffer.from("This "),
  Buffer.from("is "),
  Buffer.from("a "),
  Buffer.from("torrent!")
];

pieces.forEach((piece, index) => {
  const hash = crypto
    .createHash('sha1')
    .update(piece)
    .digest('hex');

  console.log(`Piece ${index}: ${hash}`);
});