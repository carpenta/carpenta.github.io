import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  { name: { ko: '데이터', en: 'Data' }, items: ['Apache Spark', 'Kafka', 'HBase', 'Hadoop (HDFS/MapReduce)', 'Airflow'] },
  { name: { ko: '인프라', en: 'Infrastructure' }, items: ['Kubernetes', 'etcd', 'ArgoCD', 'Helm', 'Docker', 'CI/CD Pipelines', 'Datadog', 'Redis'] },
  { name: { ko: 'AI 검색', en: 'AI search' }, items: ['LLM Gateway', 'LangGraph', 'RAG', 'Vector Database', 'ElasticSearch'] },
  { name: { ko: '언어와 도구', en: 'Languages and tools' }, items: ['Java', 'Kotlin', 'Python', 'Go', 'Git'] },
];
