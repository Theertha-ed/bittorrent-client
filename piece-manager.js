class PieceManager {

  constructor(totalPieces) {

    this.missing = [];

    for (let i = 0; i < totalPieces; i++) {
      this.missing.push(i);
    }

    this.completed = [];
  }

  nextPiece() {

    if (this.missing.length === 0) {
      return null;
    }

    return this.missing.shift();
  }

  markComplete(pieceIndex) {

    this.completed.push(pieceIndex);

    console.log(
      `Completed pieces: ${this.completed.length}`
    );
  }
}

module.exports = PieceManager;