function buildInterested() {
  const buf = Buffer.alloc(5);
  buf.writeUInt32BE(1, 0); // length
  buf.writeUInt8(2, 4);    // interested = 2
  return buf;
}

function buildRequest(index, begin, length) {
  const buf = Buffer.alloc(17);

  buf.writeUInt32BE(13, 0); // payload size
  buf.writeUInt8(6, 4);     // request = 6

  buf.writeUInt32BE(index, 5);
  buf.writeUInt32BE(begin, 9);
  buf.writeUInt32BE(length, 13);

  return buf;
}

module.exports = {
  buildInterested,
  buildRequest
};