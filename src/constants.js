export const MEDIA_LABELS = {
  rakuten: '楽天',
  amazon: 'Amazon',
  yahoo: 'Yahoo',
  tiktok: 'TikTok',
  other: 'その他',
};

export const MEDIA_BADGE_CLASS = {
  rakuten: 'badge-rakuten',
  amazon:  'badge-amazon',
  yahoo:   'badge-yahoo',
  tiktok:  'badge-tiktok',
  other:   'badge-other',
};

export const MEDIA_ICON_STYLE = {
  rakuten: { background: '#FEF0EC', color: '#C0401A' },
  amazon:  { background: '#FEF8EC', color: '#A0620A' },
  yahoo:   { background: '#EEF2FF', color: '#3A5AC0' },
  tiktok:  { background: '#ECFDF3', color: '#166534' },
  other:   { background: '#F4F6FA', color: '#5A6478' },
};

export const VIEW_TITLES = {
  today:   '今日のタスク',
  week:    '今週のタスク',
  someday: 'いつかやる',
  all:     'すべて',
  rakuten: '楽天',
  amazon:  'Amazon',
  yahoo:   'Yahoo',
  tiktok:  'TikTok',
  other:   'その他',
};

export const ACCENT_BAR_COLOR = {
  today:   '#7C5CF6',
  week:    '#0EA5D4',
  someday: '#A0620A',
  all:     '#A0A8BB',
  rakuten: '#C0401A',
  amazon:  '#A0620A',
  yahoo:   '#3A5AC0',
  tiktok:  '#166534',
  other:   '#A0A8BB',
};

export const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
export const MEDIA_LIST = ['rakuten', 'amazon', 'yahoo', 'tiktok', 'other'];
export const STORAGE_KEY = 'ec_tasks_v1';

export const today = () => new Date().toISOString().slice(0, 10);

export const weekEnd = () => {
  const d = new Date();
  d.setDate(d.getDate() + (6 - d.getDay()));
  return d.toISOString().slice(0, 10);
};

export const fmtDate = (s) => {
  if (!s) return null;
  const d = new Date(s + 'T00:00:00');
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

export const isUrgent = (s) => s && s < today();
export const isNoDate = (t) => !t.start && !t.end;

export const SEED_TASKS = () => {
  const t = today();
  const w = weekEnd();
  return [
    { id: 1, name: '商品説明文リライト', media: 'rakuten', start: t, end: t, done: false, open: false, subs: [], ts: Date.now() - 5000 },
    { id: 2, name: '広告レポート確認',   media: 'amazon',  start: t, end: w, done: false, open: true,  subs: [
      { id: 11, name: 'レポートDL',   start: t, end: t, done: false },
      { id: 12, name: 'ACOS確認・調整', start: '',  end: w, done: true  },
    ], ts: Date.now() - 4000 },
    { id: 3, name: '新商品登録',          media: 'tiktok',  start: t, end: w, done: false, open: false, subs: [], ts: Date.now() - 3000 },
    { id: 4, name: 'クーポン設定',        media: 'yahoo',   start: w, end: w, done: true,  open: false, subs: [], ts: Date.now() - 2000 },
    { id: 5, name: 'FBA在庫補充',         media: 'amazon',  start: '', end: '', done: false, open: false, subs: [], ts: Date.now() - 1000 },
  ];
};
