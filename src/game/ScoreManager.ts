export class ScoreManager {
  private score = 0;

  addScore(delta: number): void {
    this.score = Math.max(0, this.score + delta);
  }

  getScore(): number {
    return this.score;
  }

  reset(): void {
    this.score = 0;
  }
}
