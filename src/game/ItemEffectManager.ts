import type { ItemEffect } from '../types';
import type { ButtonManager } from './ButtonManager';
import type { ProjectileManager } from './ProjectileManager';

export interface ItemEffectCallbacks {
  onTimeReduction: (seconds: number) => void;
  onButtonAdded: () => void;
}

export class ItemEffectManager {
  constructor(
    private readonly buttonManager: ButtonManager,
    private readonly projectileManager: ProjectileManager,
    private readonly callbacks: ItemEffectCallbacks
  ) {}

  apply(effect: ItemEffect): void {
    switch (effect.effectType) {
      case 'add_button': {
        const added = this.buttonManager.addButton();
        if (added) this.callbacks.onButtonAdded();
        break;
      }
      case 'slow_projectiles':
        this.projectileManager.applySlowEffect(effect.value);
        break;
      case 'time_reduction':
        this.callbacks.onTimeReduction(effect.value);
        break;
    }
  }
}
