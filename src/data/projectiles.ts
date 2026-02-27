import type { ItemEffect } from '../types';

export const ATTACK_STRINGS: string[] = [
  'GET /api/users',
  'ERROR_404',
  'POST /login',
  'DELETE /user/1',
  'DROP TABLE users',
  'rm -rf /',
  'FATAL: connection refused',
  '500 Internal Server Error',
  'CRITICAL: disk full',
  '403 Forbidden',
  'ECONNREFUSED',
  'SIGKILL received',
  '401 Unauthorized',
  '408 Request Timeout',
];

export interface ItemDef {
  displayText: string;
  effect: ItemEffect;
}

export const ITEM_DEFS: ItemDef[] = [
  { displayText: '200 OK',           effect: { effectType: 'add_button',       value: 1   } },
  { displayText: 'item_cache',       effect: { effectType: 'slow_projectiles',  value: 0.7 } },
  { displayText: 'SPEED_boost',      effect: { effectType: 'time_reduction',    value: 10  } },
  { displayText: '304 Not Modified', effect: { effectType: 'slow_projectiles',  value: 0.8 } },
  { displayText: 'health_pack',      effect: { effectType: 'add_button',        value: 1   } },
  { displayText: 'cache_hit',        effect: { effectType: 'slow_projectiles',  value: 0.5 } },
  { displayText: 'BONUS_time',       effect: { effectType: 'time_reduction',    value: 15  } },
  { displayText: '201 Created',      effect: { effectType: 'add_button',        value: 1   } },
];

export const ITEM_STRINGS: string[] = ITEM_DEFS.map((d) => d.displayText);
