import type { Locale } from '../lib/paths';

export type L10n = Record<Locale, string>;

export interface Achievement {
  title: L10n;
  detail: L10n;
}

export interface Experience {
  id: string;
  company: L10n;
  team?: L10n;
  role: L10n;
  period: L10n;
  summary: L10n;
  stack: string[];
  achievements: Achievement[];
}

export interface EducationItem {
  school: L10n;
  detail: L10n;
  period: string;
}

export interface Certificate {
  name: L10n;
  issuer: L10n;
  date: string;
}

export interface SkillGroup {
  name: L10n;
  items: string[];
}

export interface Project {
  id: string;
  name: string;
  description: L10n;
  status: L10n;
  stack: string[];
  url?: string;
}

export interface DiagramNode {
  label: L10n;
  note?: L10n;
  /** 이 프로젝트에서 새로 만들거나 바꾼 부분 */
  changed?: boolean;
}
/** 위에서 아래로 흐르는 단계. 한 단계에 노드가 여럿이면 나란히 놓인다. */
export interface Diagram {
  caption: L10n;
  rows: DiagramNode[][];
  /** 그림이 실제와 다르게 줄인 부분이 있으면 여기에 밝힌다. */
  note?: L10n;
}

export interface Highlight {
  id: string;
  title: L10n;
  tag: L10n;
  period: string;
  stack: string[];
  background: L10n;
  decisions: L10n[];
  result: L10n;
  diagram: Diagram;
}

export type DrawingId = 'spam' | 'pay' | 'data' | 'infra' | 'ai';

/** 첫 화면에서 경력을 이야기하는 단위. 한 회사에 여러 장이 있을 수 있다. */
export interface Chapter {
  /** 그림(lib/drawings.ts)과 앵커의 이름을 겸한다. */
  id: DrawingId;
  /** experience.ts의 id */
  job: string;
  /** highlights.ts의 id. 없으면 회사의 업무 설명을 펼쳐 보여 준다. */
  highlight?: string;
  /** 한 회사에 장이 여럿일 때만 적는다. */
  period?: L10n;
  /** `|`는 줄을 바꿔도 되는 자리다. */
  title: L10n;
  /** 없으면 회사의 기술 목록을 쓴다. */
  stack?: string[];
  alsoUsed?: string[];
  /** `전 → 후`로 적으면 화살표를 작게 그린다. */
  result: L10n;
  resultLabel: L10n;
  summary: L10n;
  drawing: {
    alt: L10n;
    caption: L10n;
    /** 그림 안에 찍는 글자. 순서는 lib/drawings.ts가 정한다. */
    labels: L10n[];
  };
}

export interface Tool {
  slug: string;
  kind: 'static' | 'built';
  title: L10n;
  description: L10n;
  tags: string[];
  /** 카드에 넣는 화면 그림(public/shots/<slug>.webp, 720×450)의 대체 글. */
  imageAlt: L10n;
}
