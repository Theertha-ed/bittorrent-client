const crypto = require('crypto');

const piece = Buffer.from("This ");

const hash = crypto
  .createHash('sha1')
  .update(piece)
  .digest('hex');

console.log(hash);