const http = require('http');

http.get('http://router.bittorrent.com:6969/announce', (res) => {
    console.log('Status:', res.statusCode);

    const chunks = [];
    res.on('data', c => chunks.push(c));
    res.on('end', () => {
        console.log('Response length:', Buffer.concat(chunks).length);
    });
}).on('error', console.error);