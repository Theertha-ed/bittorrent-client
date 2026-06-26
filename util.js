const crypto = require('crypto');

function genPeerId() {
    return crypto.randomBytes(20);
}

module.exports = {
    genPeerId
};