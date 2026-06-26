const url = require('url');

function getTrackerURL(torrent) {
    return url.parse(
        torrent.announce.toString()
    );
}

module.exports = {
    getTrackerURL
};