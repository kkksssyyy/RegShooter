import type { RegexButton, RegexPatternDef, StageConfig, ButtonType } from '../types';
import { PATTERNS_A, PATTERNS_B, PATTERNS_C, PATTERNS_D } from '../data/patterns';
import { GAME_CONFIG } from '../config/gameConfig';

export class ButtonManager {
  private buttons: RegexButton[] = [];
  private patternQueue: RegexPatternDef[] = [];
  private nextId = 0;

  initialize(stageConfig: StageConfig): void {
    this.buttons = [];
    this.nextId = 0;
    this.buildQueue();

    const { A, B, C, D } = stageConfig.buttonComposition;
    const composition: { type: ButtonType; count: number }[] = [
      { type: 'A', count: A },
      { type: 'B', count: B },
      { type: 'C', count: C },
      { type: 'D', count: D },
    ];

    for (const { type, count } of composition) {
      for (let i = 0; i < count; i++) {
        const patternDef = this.dequeuePatternOfType(type);
        if (patternDef) {
          this.buttons.push(this.createButton(patternDef));
        }
      }
    }

    this.ensureNoDuplicates();
  }

  getButtons(): RegexButton[] {
    return [...this.buttons];
  }

  pressButton(id: string): RegexButton {
    const idx = this.buttons.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error(`Button not found: ${id}`);

    const current = this.buttons[idx]!;
    const newPatternDef = this.getNextUniquePattern(current.patternDef.type);
    const updated: RegexButton = { ...current, patternDef: newPatternDef, type: newPatternDef.type };
    this.buttons[idx] = updated;

    if (this.patternQueue.length <= GAME_CONFIG.QUEUE_REFILL_THRESHOLD) {
      this.buildQueue();
    }

    return updated;
  }

  addButton(): boolean {
    if (this.buttons.length >= GAME_CONFIG.MAX_BUTTONS) {
      return false;
    }

    // Add a type-A button preferentially
    const patternDef = this.getNextUniquePattern('A') ?? this.getNextUniquePattern('B');
    if (!patternDef) return false;

    this.buttons.push(this.createButton(patternDef));
    return true;
  }

  private createButton(patternDef: RegexPatternDef): RegexButton {
    return {
      id: `btn_${this.nextId++}`,
      patternDef,
      type: patternDef.type,
      isActive: true,
    };
  }

  private buildQueue(): void {
    const allPatterns = [...PATTERNS_A, ...PATTERNS_B, ...PATTERNS_C, ...PATTERNS_D];
    const shuffled = this.shuffle(allPatterns);
    this.patternQueue.push(...shuffled);
  }

  private dequeuePatternOfType(type: ButtonType): RegexPatternDef | undefined {
    const idx = this.patternQueue.findIndex((p) => p.type === type);
    if (idx === -1) return undefined;
    const [found] = this.patternQueue.splice(idx, 1);
    return found;
  }

  private getNextUniquePattern(preferredType: ButtonType): RegexPatternDef {
    const usedPatterns = new Set(this.buttons.map((b) => b.patternDef.pattern));

    // Try preferred type first
    for (let i = 0; i < this.patternQueue.length; i++) {
      const p = this.patternQueue[i]!;
      if (p.type === preferredType && !usedPatterns.has(p.pattern)) {
        this.patternQueue.splice(i, 1);
        return p;
      }
    }

    // Fallback: any type
    for (let i = 0; i < this.patternQueue.length; i++) {
      const p = this.patternQueue[i]!;
      if (!usedPatterns.has(p.pattern)) {
        this.patternQueue.splice(i, 1);
        return p;
      }
    }

    // Queue exhausted – rebuild and try again
    this.buildQueue();
    return this.getNextUniquePattern(preferredType);
  }

  private ensureNoDuplicates(): void {
    const seen = new Set<string>();
    for (let i = 0; i < this.buttons.length; i++) {
      const btn = this.buttons[i]!;
      if (seen.has(btn.patternDef.pattern)) {
        const newPatternDef = this.getNextUniquePattern(btn.type);
        this.buttons[i] = { ...btn, patternDef: newPatternDef, type: newPatternDef.type };
      }
      seen.add(this.buttons[i]!.patternDef.pattern);
    }
  }

  private shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  }
}
