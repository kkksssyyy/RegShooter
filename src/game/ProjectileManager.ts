import type { Projectile, StageConfig } from '../types';
import { ATTACK_STRINGS, ITEM_DEFS } from '../data/projectiles';
import { GAME_CONFIG } from '../config/gameConfig';

export class ProjectileManager {
  private projectiles: Projectile[] = [];
  private nextId = 0;
  private speedMultiplier = 1.0;

  getProjectiles(): Projectile[] {
    return [...this.projectiles];
  }

  spawn(stageConfig: StageConfig, gameWidth: number): Projectile | null {
    if (this.projectiles.length >= stageConfig.maxProjectilesOnScreen) {
      return null;
    }

    const isAttack = Math.random() < stageConfig.attackRatio;
    const variance =
      (Math.random() * 2 - 1) * stageConfig.projectileSpeedVariance;
    const speed = (stageConfig.projectileSpeedBase + variance) * this.speedMultiplier;

    const projectile: Projectile = isAttack
      ? this.createAttack(speed, gameWidth)
      : this.createItem(speed, gameWidth);

    this.projectiles.push(projectile);
    return projectile;
  }

  update(deltaMs: number): void {
    const deltaS = deltaMs / 1000;
    for (const p of this.projectiles) {
      p.y += p.velocityY * deltaS;
    }
  }

  remove(id: string): void {
    this.projectiles = this.projectiles.filter((p) => p.id !== id);
  }

  getProjectilesAtBoundary(): Projectile[] {
    return this.projectiles.filter((p) => p.y >= GAME_CONFIG.PROJECTILE_BOUNDARY_Y);
  }

  applySlowEffect(multiplier: number): void {
    this.speedMultiplier *= multiplier;
    for (const p of this.projectiles) {
      p.velocityY *= multiplier;
    }
  }

  reset(): void {
    this.projectiles = [];
    this.speedMultiplier = 1.0;
  }

  private createAttack(speed: number, gameWidth: number): Projectile {
    const text = ATTACK_STRINGS[Math.floor(Math.random() * ATTACK_STRINGS.length)]!;
    return {
      id: `proj_${this.nextId++}`,
      displayText: text,
      projectileType: 'attack',
      velocityY: speed,
      x: this.randomX(gameWidth),
      y: -30,
    };
  }

  private createItem(speed: number, gameWidth: number): Projectile {
    const def = ITEM_DEFS[Math.floor(Math.random() * ITEM_DEFS.length)]!;
    return {
      id: `proj_${this.nextId++}`,
      displayText: def.displayText,
      projectileType: 'item',
      velocityY: speed,
      x: this.randomX(gameWidth),
      y: -30,
      itemEffect: def.effect,
    };
  }

  private randomX(gameWidth: number): number {
    return Math.floor(Math.random() * (gameWidth - 200)) + 100;
  }
}
