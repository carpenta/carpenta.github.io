// The 66 books of the Protestant canon as the Korean Bible Society (대한성서공회) lists them for 개역개정: the full name,
// the usual abbreviation, the society's book code (its reading page's `book=`), and the number of chapters. Facts, not
// text: no verse of any version is kept in the app. Names, codes and chapters were read from the society's own book
// list (bskorea.or.kr/bible/js/bible.list.js, szGAEBook) on 2026-12-07; the abbreviations are 개역개정's.

export interface Book {
  /** The society's code: `gen` … `rev`. Jonah is `jnh`. */
  code: string;
  name: string;
  short: string;
  chapters: number;
  testament: 'old' | 'new';
}

const OLD: [string, string, string, number][] = [
  ['gen', '창세기', '창', 50], ['exo', '출애굽기', '출', 40], ['lev', '레위기', '레', 27], ['num', '민수기', '민', 36],
  ['deu', '신명기', '신', 34], ['jos', '여호수아', '수', 24], ['jdg', '사사기', '삿', 21], ['rut', '룻기', '룻', 4],
  ['1sa', '사무엘상', '삼상', 31], ['2sa', '사무엘하', '삼하', 24], ['1ki', '열왕기상', '왕상', 22], ['2ki', '열왕기하', '왕하', 25],
  ['1ch', '역대상', '대상', 29], ['2ch', '역대하', '대하', 36], ['ezr', '에스라', '스', 10], ['neh', '느헤미야', '느', 13],
  ['est', '에스더', '에', 10], ['job', '욥기', '욥', 42], ['psa', '시편', '시', 150], ['pro', '잠언', '잠', 31],
  ['ecc', '전도서', '전', 12], ['sng', '아가', '아', 8], ['isa', '이사야', '사', 66], ['jer', '예레미야', '렘', 52],
  ['lam', '예레미야애가', '애', 5], ['ezk', '에스겔', '겔', 48], ['dan', '다니엘', '단', 12], ['hos', '호세아', '호', 14],
  ['jol', '요엘', '욜', 3], ['amo', '아모스', '암', 9], ['oba', '오바댜', '옵', 1], ['jnh', '요나', '욘', 4],
  ['mic', '미가', '미', 7], ['nam', '나훔', '나', 3], ['hab', '하박국', '합', 3], ['zep', '스바냐', '습', 3],
  ['hag', '학개', '학', 2], ['zec', '스가랴', '슥', 14], ['mal', '말라기', '말', 4],
];

const NEW: [string, string, string, number][] = [
  ['mat', '마태복음', '마', 28], ['mrk', '마가복음', '막', 16], ['luk', '누가복음', '눅', 24], ['jhn', '요한복음', '요', 21],
  ['act', '사도행전', '행', 28], ['rom', '로마서', '롬', 16], ['1co', '고린도전서', '고전', 16], ['2co', '고린도후서', '고후', 13],
  ['gal', '갈라디아서', '갈', 6], ['eph', '에베소서', '엡', 6], ['php', '빌립보서', '빌', 4], ['col', '골로새서', '골', 4],
  ['1th', '데살로니가전서', '살전', 5], ['2th', '데살로니가후서', '살후', 3], ['1ti', '디모데전서', '딤전', 6], ['2ti', '디모데후서', '딤후', 4],
  ['tit', '디도서', '딛', 3], ['phm', '빌레몬서', '몬', 1], ['heb', '히브리서', '히', 13], ['jas', '야고보서', '약', 5],
  ['1pe', '베드로전서', '벧전', 5], ['2pe', '베드로후서', '벧후', 3], ['1jn', '요한1서', '요일', 5], ['2jn', '요한2서', '요이', 1],
  ['3jn', '요한3서', '요삼', 1], ['jud', '유다서', '유', 1], ['rev', '요한계시록', '계', 22],
];

const make = (testament: Book['testament']) => ([code, name, short, chapters]: [string, string, string, number]): Book => ({ code, name, short, chapters, testament });

export const BOOKS: readonly Book[] = [...OLD.map(make('old')), ...NEW.map(make('new'))];

/** Other ways a book is written: 개역한글's 요한일서, and the full names some readers type for the short ones. */
const ALIASES: Record<string, string> = { 요한일서: '1jn', 요한이서: '2jn', 요한삼서: '3jn' };

const byCode = new Map(BOOKS.map((b) => [b.code, b]));
const byName = new Map<string, Book>([
  ...BOOKS.map((b) => [b.name, b] as const),
  ...BOOKS.map((b) => [b.short, b] as const),
  ...Object.entries(ALIASES).map(([alias, code]) => [alias, byCode.get(code)!] as const),
]);

export const bookByCode = (code: string): Book | undefined => byCode.get(code);
export const bookByName = (name: string): Book | undefined => byName.get(name);

/** Every name and abbreviation, longest first, for a pattern that must try 요한1서 before 요 and 요일 before 요. */
export const BOOK_WORDS: readonly string[] = [...byName.keys()].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));

/** 시편 counts 편, every other book 장. */
export const chapterWord = (book: Book): string => (book.code === 'psa' ? '편' : '장');

/** The versions the society's reading page opens, by its `version=` code; 개역개정 first, the default. */
export const VERSIONS = [
  { code: 'GAE', name: '개역개정' },
  { code: 'HAN', name: '개역한글' },
  { code: 'SAENEW', name: '새번역' },
  { code: 'COGNEW', name: '공동번역 개정판' },
] as const;

export type VersionCode = (typeof VERSIONS)[number]['code'];
export const DEFAULT_VERSION: VersionCode = 'GAE';
export const versionName = (code: VersionCode): string => VERSIONS.find((v) => v.code === code)!.name;
export const isVersion = (value: unknown): value is VersionCode => VERSIONS.some((v) => v.code === value);
