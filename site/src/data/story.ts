import type { Chapter } from './types';

/** 경력의 장. 시간순이며, `job`이 experience.ts의 회사에, `highlight`가 highlights.ts의 자세한 설명에 이어진다. */
export const chapters: Chapter[] = [
  {
    id: 'spam',
    job: 'kakao',
    title: {
      ko: 'Anti-Spam 핑거프린트 엔진,| Hadoop/Spark 로그 DW',
      en: 'Anti-spam fingerprint engine,| Hadoop/Spark log warehouse',
    },
    result: { ko: '하루 수억 건', en: 'Hundreds of millions a day' },
    resultLabel: { ko: '분석한 검색 노출·클릭 로그', en: 'Search impression and click logs analyzed' },
    summary: {
      ko: '실시간 검색 노출·클릭 데이터에서 어뷰징 매크로와 스팸 트래픽 필터링. 스팸 패턴 분석용 DW 구축·운영.',
      en: 'Filtered abusive macros and spam traffic out of real-time search impression and click data. Built and ran the data warehouse used to analyze spam patterns.',
    },
    drawing: {
      alt: {
        ko: '수많은 점이 가는 문을 지나며 빨간 점만 아래로 걸러지는 그림',
        en: 'Countless dots pass through a thin gate, and only the red ones drop out below',
      },
      caption: {
        ko: '설명용 그림. 점의 수와 비율은 실제와 다름',
        en: 'Illustration only. The number and ratio of dots are not real figures',
      },
      labels: [],
    },
  },
  {
    id: 'pay',
    job: 'kakaopay',
    title: {
      ko: '결제 로그 자동 대사|(Reconciliation) 파이프라인',
      en: 'Automatic payment log| reconciliation pipeline',
    },
    result: { ko: '0%', en: '0%' },
    resultLabel: { ko: '정산 오류율', en: 'Settlement error rate' },
    summary: {
      ko: '결제 로그 수백만 건 자동 대사. 결제 승인 백엔드는 Circuit Breaker와 Failover로 장애 격리.',
      en: 'Reconciled millions of payment logs automatically. In the payment authorization backend, circuit breakers and failover isolate failures.',
    },
    drawing: {
      alt: {
        ko: '왼쪽 기록과 오른쪽 기록이 가는 선으로 하나씩 모두 짝지어진 그림',
        en: 'Every record on the left is joined by a thin line to one record on the right',
      },
      caption: {
        ko: '설명용 그림. 실제 대사 건수는 수백만 건',
        en: 'Illustration only. The pipeline reconciled millions of logs',
      },
      labels: [
        { ko: '결제 로그', en: 'Payment logs' },
        { ko: '대사할 기록', en: 'Records to match' },
      ],
    },
  },
  {
    id: 'data',
    job: 'skt',
    highlight: 'data-platform',
    period: { ko: '2018.05 ~ 2021.12', en: 'May 2018 – Dec 2021' },
    title: {
      ko: 'Spark·Kafka 실시간 ETL,| HBase 데이터 플랫폼',
      en: 'Spark and Kafka real-time ETL,| HBase data platform',
    },
    stack: ['Spark', 'Kafka', 'HBase', 'Java', 'Spring Boot', 'OAuth2'],
    result: { ko: '5.7배', en: '5.7x' },
    resultLabel: { ko: '수집 처리량, 78 → 450+ TPS', en: 'Ingest throughput, 78 → 450+ TPS' },
    summary: {
      ko: '사업부별로 흩어진 300TB+, 150억 건의 데이터를 HBase 카탈로그로 통합. 비동기 아웃박스와 G1GC 튜닝으로 수집 병목 해소.',
      en: 'Unified 15 billion records (300TB+) scattered across business units into one HBase catalog. An asynchronous outbox and G1GC tuning removed the ingestion bottleneck.',
    },
    drawing: {
      alt: {
        ko: '흩어진 가는 선들이 한곳으로 모여 점 78개와 점 450개가 되는 그림',
        en: 'Scattered thin lines gather into a block of 78 dots and a block of 450 dots',
      },
      caption: { ko: '점 하나 = 1초에 수집한 데이터 1건', en: 'One dot = one record collected per second' },
      labels: [
        { ko: '1초에', en: 'Per second' },
        { ko: '78건', en: '78' },
        { ko: '450건', en: '450' },
      ],
    },
  },
  {
    id: 'infra',
    job: 'skt',
    highlight: 'k8s-saas',
    period: { ko: '2020.01 ~ 2023.12', en: 'Jan 2020 – Dec 2023' },
    title: {
      ko: 'Kubernetes 미들웨어| 자동 프로비저닝 SaaS',
      en: 'Kubernetes middleware| self-service provisioning SaaS',
    },
    stack: ['Kubernetes', 'Custom Operator', 'etcd', 'ArgoCD', 'Helm'],
    result: { ko: '48시간 → 5분', en: '48 hours → 5 min' },
    resultLabel: { ko: '프로비저닝 시간(신청부터 사용까지)', en: 'Provisioning time, from request to use' },
    summary: {
      ko: '웹 포털에서 사양을 고르면 Kafka 같은 미들웨어를 바로 배포. 클러스터 자원 활용률 10% → 52%.',
      en: 'Pick a spec in the web portal, and middleware such as Kafka is deployed right away. Cluster utilization rose from 10% to 52%.',
    },
    drawing: {
      alt: {
        ko: '5분 눈금 576개로 된 하루 시계 두 개에서 눈금 하나만 빨갛게 표시한 그림',
        en: 'Two one-day clocks made of 576 five-minute ticks, with a single tick marked in red',
      },
      caption: { ko: '눈금 하나 = 5분, 두 바퀴 576칸 = 48시간', en: 'One tick = 5 minutes, 576 ticks on two clocks = 48 hours' },
      labels: [
        { ko: '24시간', en: '24 hours' },
        { ko: '첫째 날', en: 'Day 1' },
        { ko: '둘째 날', en: 'Day 2' },
        { ko: '5분', en: '5 min' },
      ],
    },
  },
  {
    id: 'ai',
    job: 'skt',
    highlight: 'ai-search',
    period: { ko: '2023.01 ~ 2025.10', en: 'Jan 2023 – Oct 2025' },
    title: {
      ko: 'LLM Gateway,| 대화형 AI 검색 PaaS',
      en: 'LLM Gateway,| conversational AI search PaaS',
    },
    stack: ['LLM Gateway', 'LangGraph', 'RAG', 'Vector DB', 'SSE'],
    alsoUsed: ['Redis', 'Kafka', 'PySpark'],
    result: { ko: '3.2초 → 0.85초', en: '3.2 s → 0.85 s' },
    resultLabel: { ko: '평균 응답 시간', en: 'Average response time' },
    summary: {
      ko: '일부 병렬이던 검색 흐름에서 병렬화할 구간을 더 찾고, 건너뛸 단계는 처리 중에 판단해 생략. 캐시 가능한 부분은 미리 파악해 최대한 활용.',
      en: 'Found more stages to run in parallel in a search flow that was already partly parallel, and skipped steps judged unnecessary mid-request. Worked out in advance what could be cached and used the cache as much as possible.',
    },
    drawing: {
      alt: { ko: '0.01초 칸 320개와 85개를 비교한 그림', en: 'A row of 320 bars above a row of 85 bars, each bar standing for 0.01 seconds' },
      caption: { ko: '한 칸 = 0.01초, 세로 한 줄 = 0.1초', en: 'One bar = 0.01 s, one column = 0.1 s' },
      labels: [
        { ko: '개선 전', en: 'Before' },
        { ko: '3.2초', en: '3.2 s' },
        { ko: '개선 후', en: 'After' },
        { ko: '0.85초', en: '0.85 s' },
        { ko: '초', en: ' s' },
      ],
    },
  },
];
