const fs = require('fs');

class FileManager {
  constructor(totalPieces = 1) {
    this.pieces = [];
    this.totalPieces = totalPieces;
  }

  savePiece(index, data) {

    this.pieces[index] = data;

    const downloaded =
      this.pieces.filter(Boolean).length;

    console.log(
      `Saved piece ${index}`
    );

    console.log(
      `Progress: ${downloaded}/${this.totalPieces}`
    );
  }

  isComplete() {
    return (
      this.pieces.filter(Boolean).length ===
      this.totalPieces
    );
  }

  buildFile(outputPath) {

    const fileBuffer =
      Buffer.concat(
        this.pieces.filter(Boolean)
      );

    fs.writeFileSync(
      outputPath,
      fileBuffer
    );

    console.log(
      "✅ File created:",
      outputPath
    );
  }
}

module.exports = FileManager;