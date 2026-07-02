import React, { useState, useCallback, useEffect, useRef } from 'react';
import './App.css';
import {
  IconLayoutKanban, IconSun, IconCalendarWeek, IconClockPause, IconList,
  IconShoppingCart, IconBox, IconSearch, IconBrandTiktok, IconDots,
  IconCalendarEvent, IconFlag2, IconPlus, IconX, IconInbox, IconChevronRight,
} from '@tabler/icons-react';
import {
  MEDIA_LABELS, MEDIA_BADGE_CLASS,
  VIEW_TITLES, ACCENT_BAR_COLOR, WEEKDAYS, MEDIA_LIST,
  SEED_TASKS, today, weekEnd, fmtDate, isUrgent, isNoDate, STORAGE_KEY,
} from './constants';

/* ─── ストレージ ─── */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      return { tasks: d.tasks || [], nid: d.nid || 30 };
    }
  } catch (e) {}
  return { tasks: SEED_TASKS(), nid: 30 };
}
function saveTasks(tasks, nid) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, nid })); } catch (e) {}
}

/* ─── 日付ピル ─── */
function DatePill({ date, urgent }) {
  if (!date) return null;
  return (
    <span className={`date-pill${urgent ? ' urgent' : ''}`}>
      <IconFlag2 size={11} />{fmtDate(date)}
    </span>
  );
}
function StartPill({ date }) {
  if (!date) return null;
  return (
    <span className="date-pill">
      <IconCalendarEvent size={11} />{fmtDate(date)}
    </span>
  );
}
function MediaBadge({ media }) {
  return <span className={`badge ${MEDIA_BADGE_CLASS[media]}`}>{MEDIA_LABELS[media]}</span>;
}

/* ─── サブタスク行 ─── */
function SubRow({ sub, pid, onToggle, onDelete }) {
  const urgent = isUrgent(sub.end) && !sub.done;
  return (
    <div className={`sub-row${sub.done ? ' done' : ''}`}>
      <input type="checkbox" className="task-cb" checked={sub.done} onChange={() => onToggle(pid, sub.id)} />
      <span className={`sub-name${sub.done ? ' done' : ''}`}>{sub.name}</span>
      <div className="sub-dates">
        <StartPill date={sub.start} />
        <DatePill date={sub.end} urgent={urgent} />
      </div>
      <button className="del-btn" onClick={() => onDelete(pid, sub.id)} aria-label="削除">
        <IconX size={12} />
      </button>
    </div>
  );
}

/* ─── タスクブロック ─── */
function TaskBlock({ task, onToggle, onToggleSub, onDelete, onDeleteSub, onToggleOpen, onAddSub }) {
  const urgent = isUrgent(task.end) && !task.done;
  const hasSubs = task.subs && task.subs.length > 0;
  const doneCount = hasSubs ? task.subs.filter(s => s.done).length : 0;
  const allDone = hasSubs && doneCount === task.subs.length;
  const isOpen = hasSubs && task.open;

  return (
    <div className="task-block">
      <div className={`task-row${task.done ? ' done' : ''}${isOpen ? ' open-sub' : ''}`}>
        {hasSubs ? (
          <button className={`toggle-btn${isOpen ? ' open' : ''}`} onClick={() => onToggleOpen(task.id)} aria-label="開閉">
            <IconChevronRight size={14} />
          </button>
        ) : (
          <button className="sub-add-icon" onClick={() => onAddSub(task.id)} title="サブタスクを追加" aria-label="サブタスクを追加">
            <IconPlus size={11} />
          </button>
        )}
        <input type="checkbox" className="task-cb" checked={task.done} onChange={() => onToggle(task.id)} />
        <span className={`task-name${task.done ? ' done' : ''}`}>{task.name}</span>
        <div className="task-meta">
          {hasSubs && (
            <span className={`progress${allDone ? ' full' : ''}`}>{doneCount}/{task.subs.length}</span>
          )}
          <MediaBadge media={task.media} />
          <StartPill date={task.start} />
          <DatePill date={task.end} urgent={urgent} />
        </div>
        <button className="del-btn" onClick={() => onDelete(task.id)} aria-label="削除">
          <IconX size={13} />
        </button>
      </div>

      {hasSubs && (
        <div className="sub-area" style={isOpen ? {} : { display: 'none' }}>
          {task.subs.map(s => (
            <SubRow key={s.id} sub={s} pid={task.id} onToggle={onToggleSub} onDelete={onDeleteSub} />
          ))}
          <button className="sub-add-btn" onClick={() => onAddSub(task.id)}>
            <IconPlus size={11} /> サブタスクを追加
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── 追加モーダル ─── */
function AddModal({ parentTask, onClose, onSave }) {
  const [name, setName]   = useState('');
  const [media, setMedia] = useState('rakuten');
  const [start, setStart] = useState('');
  const [end, setEnd]     = useState('');
  const inputRef = useRef(null);

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 50); }, []);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), media, start, end });
    onClose();
  };

  const isSub = !!parentTask;

  return (
    <div className="modal-overlay open" onClick={e => e.target.classList.contains('modal-overlay') && onClose()}>
      <div className="modal-sheet">
        <h3>{isSub ? 'サブタスクを追加' : 'タスクを追加'}</h3>
        {isSub && <div className="modal-hint">親タスク：{parentTask.name}</div>}
        <div className="form-row">
          <label>タスク名</label>
          <input ref={inputRef} value={name} onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()} placeholder="例：商品ページ改善" />
        </div>
        {!isSub && (
          <div className="form-row">
            <label>媒体</label>
            <select value={media} onChange={e => setMedia(e.target.value)}>
              {MEDIA_LIST.map(m => <option key={m} value={m}>{MEDIA_LABELS[m]}</option>)}
            </select>
          </div>
        )}
        <div className="form-date-grid">
          <div className="form-row">
            <label>着手予定日</label>
            <input type="date" value={start} onChange={e => setStart(e.target.value)} />
          </div>
          <div className="form-row">
            <label>〆切日{!isSub && <span style={{fontSize:'11px',color:'#A0A8BB'}}> （空＝いつか）</span>}</label>
            <input type="date" value={end} onChange={e => setEnd(e.target.value)} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose}>キャンセル</button>
          <button className="btn-primary" onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}

/* ─── サイドバー ─── */
const NAV_VIEWS = [
  { id: 'today',   label: '今日',   Icon: IconSun,          cls: 'nav-today',   hasCount: true },
  { id: 'week',    label: '今週',   Icon: IconCalendarWeek, cls: 'nav-week',    hasCount: true },
  { id: 'someday', label: 'いつか', Icon: IconClockPause,   cls: 'nav-someday', hasCount: true },
  { id: 'all',     label: 'すべて', Icon: IconList,         cls: 'nav-all',     hasCount: true },
];
const NAV_MEDIA = [
  { id: 'rakuten', label: '楽天',   Icon: IconShoppingCart, cls: 'nav-rakuten' },
  { id: 'amazon',  label: 'Amazon', Icon: IconBox,          cls: 'nav-amazon'  },
  { id: 'yahoo',   label: 'Yahoo',  Icon: IconSearch,       cls: 'nav-yahoo'   },
  { id: 'tiktok',  label: 'TikTok', Icon: IconBrandTiktok,  cls: 'nav-tiktok'  },
  { id: 'other',   label: 'その他', Icon: IconDots,         cls: 'nav-other'   },
];

function Sidebar({ tab, counts, onTabChange }) {
  return (
    <div className="sidebar">
      <div className="nav-section">ビュー</div>
      {NAV_VIEWS.map(({ id, label, Icon, cls, hasCount }) => (
        <button key={id} className={`nav-item ${cls}${tab === id ? ' active' : ''}`} onClick={() => onTabChange(id)}>
          <span className="nav-icon"><Icon size={15} /></span>
          <span className="nav-label">{label}</span>
          {hasCount && <span className="nav-count">{counts[id] ?? 0}</span>}
        </button>
      ))}
      <div className="nav-section">媒体</div>
      {NAV_MEDIA.map(({ id, label, Icon, cls }) => (
        <button key={id} className={`nav-item ${cls}${tab === id ? ' active' : ''}`} onClick={() => onTabChange(id)}>
          <span className="nav-icon"><Icon size={15} /></span>
          <span className="nav-label">{label}</span>
        </button>
      ))}
    </div>
  );
}

/* ─── メインアプリ ─── */
export default function App() {
  const init = loadTasks();
  const [tasks, setTasks]       = useState(init.tasks);
  const [nid, setNid]           = useState(init.nid);
  const [tab, setTab]           = useState('today');
  const [sort, setSort]         = useState('deadline');
  const [modal, setModal]       = useState(null); // null | { parentId: number|null }
  const [showSaved, setShowSaved] = useState(false);
  const savedTimer = useRef(null);

  const persist = useCallback((newTasks, newNid) => {
    saveTasks(newTasks, newNid ?? nid);
    setShowSaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setShowSaved(false), 1800);
  }, [nid]);

  const t = today();
  const w = weekEnd();

  const counts = {
    today:   tasks.filter(x => x.start === t || x.end === t).length,
    week:    tasks.filter(x => (x.start >= t && x.start <= w) || (x.end >= t && x.end <= w)).length,
    someday: tasks.filter(x => isNoDate(x)).length,
    all:     tasks.length,
  };
  const remaining   = tasks.filter(x => !x.done).length;
  const doneCount   = tasks.filter(x => x.done).length;
  const urgentCount = tasks.filter(x => !x.done && isUrgent(x.end)).length;

  const filtered = useCallback(() => {
    let list = [...tasks];
    if (tab === 'today')              list = list.filter(x => x.start === t || x.end === t);
    else if (tab === 'week')          list = list.filter(x => (x.start >= t && x.start <= w) || (x.end >= t && x.end <= w));
    else if (tab === 'someday')       list = list.filter(x => isNoDate(x));
    else if (MEDIA_LIST.includes(tab)) list = list.filter(x => x.media === tab);
    if (sort === 'deadline') list.sort((a, b) => (a.end   || '9999') > (b.end   || '9999') ? 1 : -1);
    else if (sort === 'start') list.sort((a, b) => (a.start || '9999') > (b.start || '9999') ? 1 : -1);
    else list.sort((a, b) => b.ts - a.ts);
    return list;
  }, [tasks, tab, sort, t, w]);

  const handleToggle = id => {
    const next = tasks.map(x => x.id === id ? { ...x, done: !x.done } : x);
    setTasks(next); persist(next);
  };
  const handleToggleSub = (pid, sid) => {
    const next = tasks.map(x => x.id === pid
      ? { ...x, subs: x.subs.map(s => s.id === sid ? { ...s, done: !s.done } : s) }
      : x);
    setTasks(next); persist(next);
  };
  const handleDelete = id => {
    const next = tasks.filter(x => x.id !== id);
    setTasks(next); persist(next);
  };
  const handleDeleteSub = (pid, sid) => {
    const next = tasks.map(x => x.id === pid ? { ...x, subs: x.subs.filter(s => s.id !== sid) } : x);
    setTasks(next); persist(next);
  };
  const handleToggleOpen = id => {
    setTasks(prev => prev.map(x => x.id === id ? { ...x, open: !x.open } : x));
  };
  const handleSave = ({ name, media, start, end }) => {
    const parentId = modal?.parentId ?? null;
    let next, newNid = nid + 1;
    if (parentId !== null) {
      next = tasks.map(x => x.id === parentId
        ? { ...x, open: true, subs: [...x.subs, { id: nid, name, start, end, done: false }] }
        : x);
    } else {
      next = [{ id: nid, name, media, start, end, done: false, open: false, subs: [], ts: Date.now() }, ...tasks];
    }
    setTasks(next); setNid(newNid); persist(next, newNid);
    setModal(null);
  };

  const viewSub = (() => {
    if (tab === 'today') {
      const d = new Date();
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${WEEKDAYS[d.getDay()]}）`;
    }
    if (tab === 'week') return `今週: ${fmtDate(t)} 〜 ${fmtDate(w)}`;
    if (tab === 'someday') return '着手日・〆切日なしのタスク';
    return '';
  })();

  const list   = filtered();
  const active = list.filter(x => !x.done);
  const done   = list.filter(x => x.done);

  const parentTask = modal?.parentId != null ? tasks.find(x => x.id === modal.parentId) : null;

  return (
    <>
      <div className="app">
        <div className="topbar">
          <div className="app-title"><IconLayoutKanban size={18} />EC タスク</div>
          <div className="stats-row">
            <div className="sc sc-all"><b>{remaining}</b> 残り</div>
            <div className="sc sc-done"><b>{doneCount}</b> 完了</div>
            <div className="sc sc-urg"><b>{urgentCount}</b> 期限切れ</div>
          </div>
        </div>

        <div className="body">
          <Sidebar tab={tab} counts={counts} onTabChange={setTab} />

          <div className="main">
            <div className="toolbar">
              <div className="toolbar-top">
                <div>
                  <div className="view-title-row">
                    <div className="accent-bar" style={{ background: ACCENT_BAR_COLOR[tab] || '#A0A8BB' }} />
                    <span className="view-title">{VIEW_TITLES[tab] || tab}</span>
                  </div>
                  {viewSub && <div className="view-sub">{viewSub}</div>}
                </div>
                <div className="toolbar-actions">
                  <span className={`saved-badge${showSaved ? ' show' : ''}`}>保存しました</span>
                  <span className="sort-label">並び順</span>
                  <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="deadline">〆切日順</option>
                    <option value="start">着手日順</option>
                    <option value="new">新着順</option>
                  </select>
                  <button className="add-btn" onClick={() => setModal({ parentId: null })}>
                    <IconPlus size={14} /> 追加
                  </button>
                </div>
              </div>
            </div>

            <div className="task-scroll">
              {list.length === 0 && (
                <div className="empty-state"><IconInbox size={36} /><span>タスクがありません</span></div>
              )}
              {active.map(task => (
                <TaskBlock key={task.id} task={task}
                  onToggle={handleToggle} onToggleSub={handleToggleSub}
                  onDelete={handleDelete} onDeleteSub={handleDeleteSub}
                  onToggleOpen={handleToggleOpen}
                  onAddSub={id => setModal({ parentId: id })} />
              ))}
              {done.length > 0 && (
                <>
                  <div className="sec-label">完了 ({done.length})</div>
                  {done.map(task => (
                    <TaskBlock key={task.id} task={task}
                      onToggle={handleToggle} onToggleSub={handleToggleSub}
                      onDelete={handleDelete} onDeleteSub={handleDeleteSub}
                      onToggleOpen={handleToggleOpen}
                      onAddSub={id => setModal({ parentId: id })} />
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {modal && (
        <AddModal
          parentTask={parentTask}
          onClose={() => setModal(null)}
          onSave={handleSave} />
      )}
    </>
  );
}
