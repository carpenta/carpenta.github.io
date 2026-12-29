// The words of the programme: the morning's and the evening's questions, the pause between them, and week 1's reading
// and practice.
// Reading and answers are in plain written Korean (~다); the questions and the screens speak to the reader (~요).
// What comes from the book is told in this app's own words with its page in the free excerpt, never copied.

const EXCERPT = 'https://innerexcellence.com/uploads/files/Inner-Excellence-Free-Excerpt.pdf';
const src = (page: string) => `(<a href="${EXCERPT}" target="_blank" rel="noopener noreferrer">무료 발췌문</a> ${page}쪽)`;

/** The four daily goals the author describes in interviews. */
export const FOUR = ['최선을 다했다', '지금 하는 일에 집중했다', '감사한 일을 떠올렸다', '루틴을 지키고, 내가 조절할 수 있는 일에 집중했다'] as const;
export const FEEL = ['불안', '조급함', '부러움', '창피함', '화', '서운함', '허탈함', '지루함'] as const;
export const WORRY = ['결과가 나쁠까 봐', '남보다 뒤처질까 봐', '남들이 나를 어떻게 볼까 봐', '실수할까 봐', '가진 것을 잃을까 봐', '잘 모르겠다'] as const;

export const WEEKS: readonly (readonly [title: string, chapters: string])[] = [
  ['결과와 나를 구분하기', '들어가며, 1장'],
  ['비교 내려놓기', '2장'],
  ['두려움 알아차리기', '3장'],
  ['배우는 쪽 고르기', '4장, 5장'],
  ['나에게 하는 말 고쳐 쓰기', '6장, 7장'],
  ['지금 하는 일에 집중하기', '8장'],
  ['긴장되는 자리에서 집중하기', '9장, 10장'],
  ['다른 사람의 성장 돕기', '11장, 결론'],
];

export interface Exercise {
  name: string;
  ask: string;
  /** The answer's own labels, set in an empty field when it is first written in. */
  frame?: string;
  pick?: { options: readonly string[]; right: readonly number[] };
  answer: string;
}

/** `say` is the week's daily practice in one line, said to oneself in the pause; `check` asks for it in the evening. */
export const WEEK1: { read: readonly string[]; train: string; say: string; check: string; exercises: readonly Exercise[] } = {
  read: [
    `이 책의 저자는 시카고 컵스 산하 팀에서 선수로 뛸 때 타율로 자신을 평가했다. 잘 친 날은 당당했고 못 친 날은 어깨가 처졌다. 그렇게 결과에 매여 있는 동안에는 실력도 제대로 나오지 않았다고 한다 ${src('xxxi~xxxii')}.`,
    `저자는 먼저 버려야 할 생각으로 세 가지를 드는데, 그중 하나가 ‘내 가치는 결과에 달려 있다’이다 ${src('xxi')}. 성공한 다음에 행복해지려 하지 말고 마음을 먼저 기르라고, 그러면 성과는 뒤따라온다고 말한다 ${src('xix')}.`,
    `결과를 보지 말라는 뜻은 아니다. 책에서는 실패를 피드백이라고 부른다 ${src('xxiv')}. 결과는 다음에 무엇을 바꿀지 알려 주는 정보일 뿐, 내가 어떤 사람인지를 매기는 점수가 아니다.`,
  ],
  train: '하루에 한 번, 결과를 듣거나 확인한 뒤에 잠깐 멈춘다. ‘이건 내가 한 일에 대한 정보다’라고 속으로 말하고, 여기서 배울 점을 하나 찾는다.',
  say: '이건 내가 한 일에 대한 정보다',
  check: '결과를 확인한 뒤 잠깐 멈추고 배울 점을 찾았다',
  exercises: [
    {
      name: '내 경험 떠올리기',
      ask: '최근에 점수나 말 한마디 때문에 하루 기분이 달라진 적이 있나요? 그 일로 알 수 있는 것과 알 수 없는 것을 나누어 적어 보세요.',
      frame: '알 수 있는 것: \n알 수 없는 것: ',
      answer: '‘알 수 있는 것’에는 그날 한 일에 대한 사실만 남아야 한다. ‘나는 부족한 사람이다’처럼 나를 평가한 문장이 있으면 ‘알 수 없는 것’으로 옮긴다.',
    },
    {
      name: '사실과 평가 구분하기',
      ask: '결과를 보고 나라는 사람을 평가한 문장을 모두 고르세요.',
      pick: {
        options: ['발표에서 질문 두 개에 답하지 못했다.', '발표를 망쳤으니 나는 이 일에 맞지 않는 사람이다.', '동료가 하루에 끝낸 일을 나는 사흘 걸려 했다.', '사흘이나 걸렸으니 나는 뒤처진 사람이다.'],
        right: [1, 3],
      },
      answer: '첫 번째와 세 번째는 실제로 있었던 일이어서, 다음에 무엇을 준비할지 정하는 데 쓸 수 있다. 두 번째와 네 번째는 한 번의 결과로 사람 전체를 평가했다.',
    },
    {
      name: '문장 고쳐 쓰기',
      ask: '“승진에서 떨어졌다. 나는 인정받지 못하는 사람이다.” 이 두 문장을 있었던 일과 다음에 할 행동으로 바꾸어 써 보세요.',
      answer: '예를 들면 “이번 승진 명단에 내 이름이 없었다. 기준이 무엇이었는지 이번 주에 팀장에게 물어본다.”로 바꿀 수 있다. 속상한 마음까지 지울 필요는 없다. “속상하다”는 감정이고, “인정받지 못하는 사람이다”는 해석이다.',
    },
    {
      name: '기억해서 쓰기',
      ask: '저자가 버려야 한다고 한 생각 세 가지를 글을 보지 않고 적어 보세요. 하나만 떠올라도 괜찮아요.',
      frame: '1. \n2. \n3. ',
      answer: `내 생각이 곧 나다. 내 가치는 결과에 달려 있다. 뛰어난 사람은 타고난다 ${src('xxi')}. 표현이 달라도 뜻이 같으면 맞은 것이다.`,
    },
    {
      name: '30분 해 보기',
      ask: '결과를 아무에게도 보여 주지 않을 일을 하나 골라 30분 동안 집중해 보세요. 끝나면 결과가 신경 쓰인 때와 다시 집중한 방법을 적어 보세요.',
      frame: '한 일: \n결과가 신경 쓰인 때: \n다시 집중한 방법: ',
      answer: '결과가 신경 쓰였다고 해서 실패한 것은 아니다. 신경 쓰인 때와 다시 집중한 방법을 하나씩 찾았으면 충분하다. 한 번도 신경 쓰이지 않았다면 어떤 일이었는지 적어 둔다.',
    },
    {
      name: '비교하는 순간',
      ask: '내가 이틀 동안 쓴 보고서와 비슷한 것을 동료가 AI로 10분 만에 만들었습니다. 이럴 때 떠오를 만한 생각을 적고, 있었던 일과 해석으로 나누어 보세요. 내가 할 수 있는 일도 하나 적어 보세요.',
      frame: '떠오른 생각: \n있었던 일: \n해석: \n내가 할 수 있는 일: ',
      answer: '예를 들면 떠오른 생각은 ‘이틀을 버렸다’이고, 있었던 일은 비슷한 보고서가 두 개 생긴 것이다. ‘내 이틀은 쓸모없었다’는 해석이다. 이틀 동안 알게 된 내용을 동료의 보고서에 보태는 것은 내가 할 수 있는 일이다.',
    },
    {
      name: '한 주 돌아보기',
      ask: '‘기록’에 모인 문장을 다시 읽어 보세요. 자주 나온 걱정은 무엇이었나요? 다음 주에 같은 걱정이 들면 무엇을 해 볼까요?',
      frame: '자주 나온 걱정: \n다음 주에 해 볼 일: ',
      answer: '‘걱정하지 않겠다’는 다짐보다 걱정이 들 때 할 행동을 적는 편이 좋다. 그 행동이 내가 조절할 수 있는 것인지도 확인한다.',
    },
  ],
};

export interface Question {
  id: 'do' | 'shake' | 'then';
  ask: string;
  help: string;
  example: string;
}

export const MORNING: readonly Question[] = [
  { id: 'do', ask: '오늘 가장 집중하고 싶은 일은 무엇인가요?', help: '잘해야 하는 일보다 마음을 다해 보고 싶은 일을 골라 보세요.', example: '예: 오후 설명회에서 질문에 천천히 답하기' },
  { id: 'shake', ask: '언제 마음이 흔들릴 것 같나요?', help: '그 순간이 왔을 때 알아차릴 수 있게 구체적으로 적어 보세요.', example: '예: 답을 모르는 질문을 받았을 때' },
  { id: 'then', ask: '그때 어떻게 할까요?', help: '그 자리에서 바로 할 수 있는 작은 행동이면 충분해요. 적은 뒤에 그 장면을 한 번 떠올려 보세요.', example: '예: 숨을 한 번 쉬고, 확인해서 알려 주겠다고 말하기' },
];

/** A minute at the moment itself. What is written here waits in the evening's questions. */
export const PAUSE = {
  breathe: { ask: '숨부터 천천히 쉬어요', help: '해가 뜨면 4초 동안 들이쉬고, 해가 지면 6초 동안 내쉬어요. 여섯 번이면 1분이에요.' },
  what: { ask: '방금 무슨 일이 있었나요?', help: '있었던 일만 한 줄로 적어 두면 저녁에 이어서 쓸 수 있어요.', example: '예: 보고서를 다시 써 오라는 말을 들었다' },
  act: { ask: '지금 할 수 있는 일은 무엇인가요?', help: '내가 조절할 수 있는 작은 일 하나면 충분해요.', example: '예: 어디를 고치면 좋을지 하나만 물어본다' },
} as const;

export const EVENING = {
  four: { ask: '오늘 실천한 것을 골라 보세요', help: '아래 네 가지는 책의 저자가 매일 목표로 삼는 것이에요. 없으면 그냥 넘어가도 괜찮아요.' },
  when: { ask: '오늘 마음이 흔들린 순간이 있었나요?', help: '평가는 빼고 있었던 일만 적어 보세요.', example: '예: 회의에서 내 제안에 아무도 답하지 않았다' },
  good: { ask: '오늘 가장 집중한 순간은 언제였나요?', help: '무엇이 도움이 됐는지도 함께 적어 보세요.', example: '예: 점심을 먹고 한 시간 동안 자료만 읽었다. 메신저를 꺼 둔 것이 도움이 됐다' },
  thought: { ask: '그때 어떤 생각이 들었나요?', help: '떠오른 생각을 그대로 적고, 그때의 감정을 골라 보세요.', example: '예: 내 말이 별로였나 보다. 괜히 말했다' },
  worry: { ask: '무엇이 걱정됐나요?', help: '가장 가까운 것을 하나 골라 보세요.' },
  did: { ask: '그때 어떻게 했고, 도움이 됐나요?', help: '잘했는지보다 무엇이 도움이 됐는지를 적어 보세요.', example: '예: 더 말하지 않고 메모만 했다. 왜 답이 없는지 물어보지 못해 아쉬웠다' },
  end: { ask: '오늘 알게 된 것을 한 문장으로 남겨 보세요', help: '며칠 뒤에 다시 보여 드릴게요.' },
  learned: { ask: '알게 된 것', example: '예: 답이 없는 것과 반대하는 것은 다르다' },
  next: { ask: '내일 해 볼 작은 행동', example: '예: 오전에 한 사람에게 의견을 물어본다' },
} as const;
