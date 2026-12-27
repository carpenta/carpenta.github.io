import type { L10n } from './types';

export const profile = {
  name: { ko: '조일환', en: 'Cho Il-hwan' } satisfies L10n,
  role: { ko: 'Developer', en: 'Developer' } satisfies L10n,
  /** 첫 화면 이름 옆에 놓이는 세 분야. */
  areas: [
    { name: { ko: '데이터', en: 'Data' }, items: 'Spark, Kafka, HBase, Hadoop, Airflow' },
    { name: { ko: '인프라', en: 'Infrastructure' }, items: 'Kubernetes, etcd, ArgoCD, Helm' },
    { name: { ko: 'AI 검색', en: 'AI search' }, items: 'LLM Gateway, LangGraph, RAG, Vector DB' },
  ] satisfies { name: L10n; items: string }[],
  headline: {
    ko: '대용량 분산 데이터 인프라와 LLM·검색 기반 AI 서비스를 다뤄 온 개발자입니다.',
    en: 'A developer who works on large-scale distributed data infrastructure and LLM- and search-based AI services.',
  } satisfies L10n,
  intro: {
    ko: '데이터를 안정적으로 모으고 분석·처리하는 시스템을 만들어 왔습니다. 카카오 검색스팸팀에서 다양한 데이터를 활용해 검색 품질을 높이는 여러 스팸 필터 모델을 설계하고 구현했습니다. SK텔레콤에서 Spark 배치·스트리밍 파이프라인과 분산 데이터 플랫폼을 만들고 운영했고, 온프레미스 인프라를 Kubernetes 기반으로 옮겨 자원을 훨씬 효율적으로 쓸 수 있게 했습니다. 이후에는 LLM Gateway와 AI 검색 서비스의 백엔드를 설계하고, 생성형 AI 서비스를 실제로 배포해 운영했습니다.',
    en: 'I have built systems that reliably collect, analyze, and process data. On the Kakao search spam team, I designed and built a range of spam filter models that draw on diverse data to improve search quality. At SK Telecom, I built and ran Spark batch and streaming pipelines and distributed data platforms, and moved on-premises infrastructure onto Kubernetes so it could be used far more efficiently. Later I designed an LLM gateway and the backend of an AI search service, and shipped and ran generative AI services in production.',
  } satisfies L10n,
  description: {
    ko: '조일환의 프로필, 경력, 프로젝트, 그리고 브라우저에서 바로 쓰는 도구 모음.',
    en: 'Profile, experience and projects of Cho Il-hwan, plus a set of tools that run in the browser.',
  } satisfies L10n,
  /** 링크 공유용 그림(public/og/)에 찍히는 문구. 바꾸면 `npm run og`로 그림을 다시 만든다. */
  share: {
    role: { ko: '데이터 · 인프라 엔지니어', en: 'Data & infrastructure engineer' } satisfies L10n,
    line: {
      ko: '데이터를 안정적으로 모으고 분석하고 처리하는 시스템을 만듭니다.',
      en: 'I build systems that reliably collect, analyze, and process data.',
    } satisfies L10n,
  },
  email: 'carpenta.dev@gmail.com',
  github: 'https://github.com/carpenta',
  resumePdf: {
    ko: '/resume/조일환_이력서.pdf',
    en: '/resume/Cho_Il-hwan_Resume.pdf',
  } satisfies L10n,
};
