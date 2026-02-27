import type { RegexPatternDef } from '../types';

export const PATTERNS_A: RegexPatternDef[] = [
  {
    pattern: '^(GET|POST|PUT|DELETE|PATCH)\\s',
    regex: /^(GET|POST|PUT|DELETE|PATCH)\s/,
    type: 'A',
    description: 'HTTPメソッド始まり',
  },
  {
    pattern: 'ERROR_\\d+',
    regex: /ERROR_\d+/,
    type: 'A',
    description: 'エラーコード形式',
  },
  {
    pattern: '^(DROP|rm|SIGKILL|ECONN)',
    regex: /^(DROP|rm|SIGKILL|ECONN)/,
    type: 'A',
    description: '危険コマンド始まり',
  },
  {
    pattern: '^(4\\d{2}|5\\d{2})\\s',
    regex: /^(4\d{2}|5\d{2})\s/,
    type: 'A',
    description: '4xx/5xxステータスコード',
  },
  {
    pattern: 'FATAL|CRITICAL',
    regex: /FATAL|CRITICAL/,
    type: 'A',
    description: '致命的ログキーワード',
  },
];

export const PATTERNS_B: RegexPatternDef[] = [
  {
    pattern: '[A-Z]{3,}',
    regex: /[A-Z]{3,}/,
    type: 'B',
    description: '3文字以上大文字列',
  },
  {
    pattern: '\\d+',
    regex: /\d+/,
    type: 'B',
    description: '数字を含む',
  },
  {
    pattern: '\\w+_\\w+',
    regex: /\w+_\w+/,
    type: 'B',
    description: 'アンダースコア区切り',
  },
  {
    pattern: '\\S{5,}',
    regex: /\S{5,}/,
    type: 'B',
    description: '5文字以上非空白',
  },
  {
    pattern: '[a-z]+',
    regex: /[a-z]+/,
    type: 'B',
    description: '小文字を含む',
  },
];

export const PATTERNS_C: RegexPatternDef[] = [
  {
    pattern: '^2\\d{2}\\s',
    regex: /^2\d{2}\s/,
    type: 'C',
    description: '2xxステータスコード始まり',
  },
  {
    pattern: '^3\\d{2}\\s',
    regex: /^3\d{2}\s/,
    type: 'C',
    description: '3xxステータスコード始まり',
  },
  {
    pattern: '(cache|boost|pack|item)',
    regex: /(cache|boost|pack|item)/i,
    type: 'C',
    description: 'アイテムキーワード',
  },
  {
    pattern: '^(health|SPEED|BONUS|cache)',
    regex: /^(health|SPEED|BONUS|cache)/,
    type: 'C',
    description: 'アイテム先頭パターン',
  },
];

export const PATTERNS_D: RegexPatternDef[] = [
  {
    pattern: '^\\d{10,}$',
    regex: /^\d{10,}$/,
    type: 'D',
    description: '10桁以上の数字のみ',
  },
  {
    pattern: '^xyz',
    regex: /^xyz/,
    type: 'D',
    description: 'xyz始まり',
  },
  {
    pattern: '^[!@#$%]+',
    regex: /^[!@#$%]+/,
    type: 'D',
    description: '記号のみ始まり',
  },
  {
    pattern: 'qqqq',
    regex: /qqqq/,
    type: 'D',
    description: 'ゲーム内に存在しないパターン',
  },
];

export const ALL_PATTERNS: RegexPatternDef[] = [
  ...PATTERNS_A,
  ...PATTERNS_B,
  ...PATTERNS_C,
  ...PATTERNS_D,
];
