function size(torrent) {
    return torrent.info.length;
}

function pieceLength(torrent) {
    return torrent.info['piece length'];
}

function pieceCount(torrent) {
    return Math.ceil(
        size(torrent) /
        pieceLength(torrent)
    );
}

module.exports = {
    size,
    pieceLength,
    pieceCount
};