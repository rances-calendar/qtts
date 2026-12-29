export type RankingMode = 'public' | 'local' | 'unavailable';

export function rankingMode(): RankingMode {
  if (process.env.AMPLIFY_BACKEND_URL) return 'public';
  if (process.env.NODE_ENV !== 'production' || process.env.QTTS_LOCAL_RANKING === '1') return 'local';
  return 'unavailable';
}
