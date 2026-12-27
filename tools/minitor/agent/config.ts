// The owner's settings live outside the repository, so no real host, program or container name is ever committed.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export interface Config {
  /** The name on the top unit. */
  name: string;
  port: number;
  /** Names besides localhost that the page may be opened by, such as the Mac's Tailscale name. */
  allowedHosts: string[];
  /** launchd labels to watch. null watches every program in ~/Library/LaunchAgents. */
  programs: string[] | null;
  ignorePrograms: string[];
  ignoreContainers: string[];
}

export const DEFAULTS: Config = { name: '맥 미니', port: 4190, allowedHosts: [], programs: null, ignorePrograms: [], ignoreContainers: [] };

export const configPath = () => process.env.MINITOR_CONFIG ?? join(homedir(), '.config/minitor/config.json');

const isNames = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === 'string' && item !== '');

const CHECKS: { [Key in keyof Config]: [(value: unknown) => boolean, string] } = {
  name: [(value) => typeof value === 'string' && value.trim() !== '', '빈 글이 아니어야 합니다'],
  port: [(value) => Number.isInteger(value) && Number(value) >= 1024 && Number(value) <= 65535, '1024부터 65535 사이의 정수여야 합니다'],
  allowedHosts: [(value) => isNames(value) && value.every((host) => /^[a-z0-9.-]+$/.test(host)), '주소의 이름만 소문자로 적습니다 (https://와 포트는 뺍니다)'],
  programs: [(value) => value === null || isNames(value), 'launchd 이름의 목록이거나 null이어야 합니다'],
  ignorePrograms: [isNames, 'launchd 이름의 목록이어야 합니다'],
  ignoreContainers: [isNames, '컨테이너 이름의 목록이어야 합니다'],
};

/** Fills in the defaults. A misspelt or malformed setting stops the program instead of being quietly ignored. */
export function readConfig(text: string): Config {
  const given: unknown = JSON.parse(text);
  if (!given || typeof given !== 'object' || Array.isArray(given)) throw new Error('설정 파일은 { }로 감싼 JSON이어야 합니다');
  for (const [key, value] of Object.entries(given)) {
    if (!Object.hasOwn(CHECKS, key)) throw new Error(`모르는 설정입니다: ${key}`);
    const [valid, rule] = CHECKS[key as keyof Config];
    if (!valid(value)) throw new Error(`${key}: ${rule}`);
  }
  return { ...DEFAULTS, ...given };
}

export function loadConfig(path = configPath()): Config {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return DEFAULTS;
    throw error;
  }
  return readConfig(text);
}
