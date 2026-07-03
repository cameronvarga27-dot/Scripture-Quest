import React, { useState, useEffect, useMemo } from "react";

/* ─────────────────────────────  DATA  ───────────────────────────── */

const VOLUMES = {
  bom: {
    label: "Book of Mormon",
    short: "BoM",
    books: [
      ["1 Nephi", 22], ["2 Nephi", 33], ["Jacob", 7], ["Enos", 1], ["Jarom", 1],
      ["Omni", 1], ["Words of Mormon", 1], ["Mosiah", 29], ["Alma", 63],
      ["Helaman", 16], ["3 Nephi", 30], ["4 Nephi", 1], ["Mormon", 9],
      ["Ether", 15], ["Moroni", 10],
    ],
  },
  ot: {
    label: "Old Testament",
    short: "OT",
    books: [
      ["Genesis", 50], ["Exodus", 40], ["Leviticus", 27], ["Numbers", 36], ["Deuteronomy", 34],
      ["Joshua", 24], ["Judges", 21], ["Ruth", 4], ["1 Samuel", 31], ["2 Samuel", 24],
      ["1 Kings", 22], ["2 Kings", 25], ["1 Chronicles", 29], ["2 Chronicles", 36],
      ["Ezra", 10], ["Nehemiah", 13], ["Esther", 10], ["Job", 42], ["Psalms", 150],
      ["Proverbs", 31], ["Ecclesiastes", 12], ["Song of Solomon", 8], ["Isaiah", 66],
      ["Jeremiah", 52], ["Lamentations", 5], ["Ezekiel", 48], ["Daniel", 12],
      ["Hosea", 14], ["Joel", 3], ["Amos", 9], ["Obadiah", 1], ["Jonah", 4],
      ["Micah", 7], ["Nahum", 3], ["Habakkuk", 3], ["Zephaniah", 3], ["Haggai", 2],
      ["Zechariah", 14], ["Malachi", 4],
    ],
  },
  nt: {
    label: "New Testament",
    short: "NT",
    books: [
      ["Matthew", 28], ["Mark", 16], ["Luke", 24], ["John", 21], ["Acts", 28],
      ["Romans", 16], ["1 Corinthians", 16], ["2 Corinthians", 13], ["Galatians", 6],
      ["Ephesians", 6], ["Philippians", 4], ["Colossians", 4], ["1 Thessalonians", 5],
      ["2 Thessalonians", 3], ["1 Timothy", 6], ["2 Timothy", 4], ["Titus", 3],
      ["Philemon", 1], ["Hebrews", 13], ["James", 5], ["1 Peter", 5], ["2 Peter", 3],
      ["1 John", 5], ["2 John", 1], ["3 John", 1], ["Jude", 1], ["Revelation", 22],
    ],
  },
};

const QUESTS = [
  { id: "pray", icon: "🙏", label: "Pray before you study", xp: 10 },
  { id: "read", icon: "📖", label: "Read at least one chapter", xp: 25 },
  { id: "ponder", icon: "💭", label: "Ponder one verse that stood out", xp: 15 },
  { id: "journal", icon: "✍️", label: "Write a journal reflection", xp: 20 },
];

const LEVELS = [
  { xp: 0, title: "Seeker" },
  { xp: 100, title: "Investigator" },
  { xp: 250, title: "Disciple" },
  { xp: 500, title: "Scriptorian" },
  { xp: 900, title: "Record Keeper" },
  { xp: 1400, title: "Stripling Warrior" },
  { xp: 2100, title: "Watchman on the Tower" },
  { xp: 3000, title: "Iron Rod Holder" },
];

const BADGES = [
  { id: "first-light", icon: "🕯️", name: "First Light", desc: "Mark your first chapter read" },
  { id: "perfect-day", icon: "🌟", name: "Perfect Day", desc: "Finish all four daily quests in one day" },
  { id: "week-flame", icon: "🔥", name: "Week of Fire", desc: "Keep a 7-day streak" },
  { id: "month-flame", icon: "☄️", name: "Forty Days & Thirty Nights", desc: "Keep a 30-day streak" },
  { id: "hundred-flame", icon: "🌋", name: "Unquenchable", desc: "Keep a 100-day streak" },
  { id: "nephi-done", icon: "⛵", name: "I Will Go and Do", desc: "Finish 1 Nephi" },
  { id: "hundred-ch", icon: "📜", name: "Century of Chapters", desc: "Read 100 chapters total" },
  { id: "bom-done", icon: "🏆", name: "Keystone", desc: "Finish the Book of Mormon" },
  { id: "nt-done", icon: "🕊️", name: "Good News", desc: "Finish the New Testament" },
  { id: "ot-done", icon: "🌿", name: "Law & Prophets", desc: "Finish the Old Testament" },
  { id: "journal-10", icon: "🖋️", name: "Small Plates", desc: "Write 10 journal entries" },
];

/* ─────────────────────────────  THEME  ───────────────────────────── */

const C = {
  bg: "#101A2E",        // night-sky navy
  panel: "#1A2740",     // raised panel
  panel2: "#223252",    // hover / nested
  line: "#31456B",
  gold: "#E8B84B",      // brass-plates gold
  goldDim: "#B9922F",
  parchment: "#F3E9D2", // primary text
  faded: "#8FA0BF",     // secondary text
  ember: "#F27D42",     // streak flame
  sage: "#8FBE9F",      // done / success
};

const SERIF = 'Georgia, "Iowan Old Style", "Times New Roman", serif';

/* ─────────────────────────  STORAGE HELPERS  ───────────────────────── */

const STORE_KEY = "scripturequest-data-v1";

const DEFAULT_DATA = {
  chapters: {},          // { "bom|1 Nephi|3": true }
  quests: {},            // { "2026-07-02": { pray: true, ... } }
  journal: [],           // [{ id, date, ref, text }]
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastReadDay: null,     // "2026-07-02"
  badges: [],            // ["first-light", ...]
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function loadData() {
  try {
    if (window.storage) {
      const r = await window.storage.get(STORE_KEY);
      if (r && r.value) return { ...DEFAULT_DATA, ...JSON.parse(r.value) };
    }
  } catch (e) { /* first run — no saved data yet */ }
  return { ...DEFAULT_DATA };
}

async function saveData(data) {
  try {
    if (window.storage) await window.storage.set(STORE_KEY, JSON.stringify(data));
  } catch (e) { console.error("Save failed", e); }
}

/* ─────────────────────────  DERIVED HELPERS  ───────────────────────── */

function levelInfo(xp) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) idx = i;
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { idx, title: cur.title, next, pct: Math.min(1, Math.max(0, pct)) };
}

function volumeProgress(data, volKey) {
  const vol = VOLUMES[volKey];
  const total = vol.books.reduce((s, [, n]) => s + n, 0);
  let read = 0;
  vol.books.forEach(([name, n]) => {
    for (let c = 1; c <= n; c++) if (data.chapters[`${volKey}|${name}|${c}`]) read++;
  });
  return { read, total, pct: total ? read / total : 0 };
}

function bookProgress(data, volKey, name, n) {
  let read = 0;
  for (let c = 1; c <= n; c++) if (data.chapters[`${volKey}|${name}|${c}`]) read++;
  return read;
}

function totalChaptersRead(data) {
  return Object.values(data.chapters).filter(Boolean).length;
}

function checkBadges(data) {
  const earned = new Set(data.badges);
  const add = (id) => earned.add(id);
  const total = totalChaptersRead(data);
  if (total >= 1) add("first-light");
  if (total >= 100) add("hundred-ch");
  const tq = data.quests[todayKey()] || {};
  if (QUESTS.every((q) => tq[q.id])) add("perfect-day");
  if (data.bestStreak >= 7) add("week-flame");
  if (data.bestStreak >= 30) add("month-flame");
  if (data.bestStreak >= 100) add("hundred-flame");
  if (bookProgress(data, "bom", "1 Nephi", 22) === 22) add("nephi-done");
  if (volumeProgress(data, "bom").pct === 1) add("bom-done");
  if (volumeProgress(data, "nt").pct === 1) add("nt-done");
  if (volumeProgress(data, "ot").pct === 1) add("ot-done");
  if (data.journal.length >= 10) add("journal-10");
  return [...earned];
}

/* ─────────────────────────────  LIAHONA  ───────────────────────────── */

function Liahona({ pct, label, sub }) {
  const R = 74, CX = 90, CY = 90;
  const circ = 2 * Math.PI * R;
  const angle = -90 + pct * 360;
  return (
    <svg viewBox="0 0 180 180" style={{ width: 190, height: 190 }} role="img" aria-label={`Progress ${Math.round(pct * 100)}%`}>
      {/* outer brass ring */}
      <circle cx={CX} cy={CY} r={84} fill="none" stroke={C.goldDim} strokeWidth="2" opacity="0.5" />
      {/* tick marks */}
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * 2 * Math.PI;
        const x1 = CX + Math.cos(a) * 80, y1 = CY + Math.sin(a) * 80;
        const x2 = CX + Math.cos(a) * (i % 6 === 0 ? 70 : 75), y2 = CY + Math.sin(a) * (i % 6 === 0 ? 70 : 75);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.goldDim} strokeWidth="1.5" opacity="0.6" />;
      })}
      {/* track + progress arc */}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.panel2} strokeWidth="9" />
      <circle
        cx={CX} cy={CY} r={R} fill="none" stroke={C.gold} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${circ * pct} ${circ}`} transform={`rotate(-90 ${CX} ${CY})`}
        style={{ transition: "stroke-dasharray 700ms ease" }}
      />
      {/* pointer needle */}
      <g transform={`rotate(${angle} ${CX} ${CY})`} style={{ transition: "transform 700ms ease" }}>
        <polygon points={`${CX},${CY - 62} ${CX - 5},${CY - 44} ${CX + 5},${CY - 44}`} fill={C.ember} />
      </g>
      <circle cx={CX} cy={CY} r={40} fill={C.panel} stroke={C.line} />
      <text x={CX} y={CY - 2} textAnchor="middle" fill={C.parchment} fontSize="22" fontWeight="700" fontFamily={SERIF}>
        {Math.round(pct * 100)}%
      </text>
      <text x={CX} y={CY + 16} textAnchor="middle" fill={C.faded} fontSize="9" letterSpacing="1.5">
        {label.toUpperCase()}
      </text>
      {sub && <text x={CX} y={CY + 28} textAnchor="middle" fill={C.faded} fontSize="8">{sub}</text>}
    </svg>
  );
}

/* ─────────────────────────────  APP  ───────────────────────────── */

export default function ScriptureQuest() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("home");
  const [volKey, setVolKey] = useState("bom");
  const [openBook, setOpenBook] = useState(null);
  const [toast, setToast] = useState(null);
  const [draft, setDraft] = useState({ ref: "", text: "" });

  useEffect(() => { loadData().then(setData); }, []);

  function ping(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function commit(next) {
    const before = new Set(next.badges || []);
    const badges = checkBadges(next);
    const fresh = badges.filter((b) => !before.has(b));
    const final = { ...next, badges };
    setData(final);
    saveData(final);
    if (fresh.length) {
      const b = BADGES.find((x) => x.id === fresh[0]);
      if (b) ping(`${b.icon} Badge earned: ${b.name}!`);
    }
  }

  if (!data) {
    return (
      <div style={{ background: C.bg, color: C.faded, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF }}>
        Opening the plates…
      </div>
    );
  }

  const tk = todayKey();
  const todayQ = data.quests[tk] || {};
  const lvl = levelInfo(data.xp);
  const streakAlive = data.lastReadDay === tk || data.lastReadDay === yesterdayKey();
  const shownStreak = streakAlive ? data.streak : 0;

  /* ── mutations ── */

  function toggleQuest(q) {
    const cur = { ...(data.quests[tk] || {}) };
    const turningOn = !cur[q.id];
    cur[q.id] = turningOn;
    if (!turningOn) delete cur[q.id];
    let next = { ...data, quests: { ...data.quests, [tk]: cur }, xp: Math.max(0, data.xp + (turningOn ? q.xp : -q.xp)) };
    if (q.id === "read" && turningOn) next = advanceStreak(next);
    if (turningOn) ping(`+${q.xp} XP`);
    commit(next);
  }

  function advanceStreak(next) {
    if (next.lastReadDay === tk) return next;
    const streak = next.lastReadDay === yesterdayKey() ? next.streak + 1 : 1;
    return { ...next, streak, bestStreak: Math.max(next.bestStreak, streak), lastReadDay: tk };
  }

  function toggleChapter(vk, book, ch) {
    const key = `${vk}|${book}|${ch}`;
    const chapters = { ...data.chapters };
    const turningOn = !chapters[key];
    if (turningOn) chapters[key] = true; else delete chapters[key];
    let next = { ...data, chapters };
    if (turningOn) {
      next.xp += 5;
      // auto-complete today's reading quest
      const cur = { ...(next.quests[tk] || {}) };
      if (!cur.read) {
        cur.read = true;
        next.xp += QUESTS.find((q) => q.id === "read").xp;
        next.quests = { ...next.quests, [tk]: cur };
        next = advanceStreak(next);
        ping("+30 XP — chapter read & quest complete");
      } else ping("+5 XP");
    } else {
      next.xp = Math.max(0, next.xp - 5);
    }
    commit(next);
  }

  function saveJournal() {
    if (!draft.text.trim()) return;
    const entry = { id: Date.now(), date: tk, ref: draft.ref.trim(), text: draft.text.trim() };
    let next = { ...data, journal: [entry, ...data.journal] };
    const cur = { ...(next.quests[tk] || {}) };
    if (!cur.journal) {
      cur.journal = true;
      next.quests = { ...next.quests, [tk]: cur };
      next.xp += QUESTS.find((q) => q.id === "journal").xp;
      ping("+20 XP — reflection recorded");
    } else ping("Reflection recorded");
    setDraft({ ref: "", text: "" });
    commit(next);
  }

  function deleteEntry(id) {
    commit({ ...data, journal: data.journal.filter((e) => e.id !== id) });
  }

  /* ── shared UI bits ── */

  const card = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 16 };

  const volProg = volumeProgress(data, volKey);
  const questsDone = QUESTS.filter((q) => todayQ[q.id]).length;

  /* ─────────────── render ─────────────── */

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.parchment, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: 460, margin: "0 auto", padding: "20px 16px 96px" }}>

        {/* header */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div>
            <div style={{ fontFamily: SERIF, fontSize: 24, fontWeight: 700, color: C.gold, letterSpacing: 0.5 }}>
              Scripture Quest
            </div>
            <div style={{ fontSize: 12, color: C.faded }}>Feast upon the words · a little every day</div>
          </div>
          <div title={streakAlive && data.streak > 0 ? "Streak alive!" : "Read today to light the flame"}
            style={{ textAlign: "center", padding: "6px 12px", borderRadius: 12, background: C.panel, border: `1px solid ${C.line}` }}>
            <div style={{ fontSize: 20, filter: shownStreak > 0 ? "none" : "grayscale(1) opacity(0.5)" }}>🔥</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: shownStreak > 0 ? C.ember : C.faded }}>{shownStreak}</div>
          </div>
        </header>

        {/* ── HOME ── */}
        {tab === "home" && (
          <>
            {/* level bar */}
            <div style={{ ...card, padding: 14, marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <span style={{ color: C.gold, fontWeight: 700 }}>Lv {lvl.idx + 1} · {lvl.title}</span>
                <span style={{ color: C.faded }}>
                  {lvl.next ? `${data.xp} / ${lvl.next.xp} XP` : `${data.xp} XP · max level`}
                </span>
              </div>
              <div style={{ height: 8, borderRadius: 99, background: C.panel2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${lvl.pct * 100}%`, background: `linear-gradient(90deg, ${C.goldDim}, ${C.gold})`, borderRadius: 99, transition: "width 500ms ease" }} />
              </div>
            </div>

            {/* liahona */}
            <div style={{ ...card, padding: "18px 14px", marginBottom: 14, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <Liahona pct={volProg.pct} label={VOLUMES[volKey].short} sub={`${volProg.read} / ${volProg.total} chapters`} />
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                {Object.entries(VOLUMES).map(([k, v]) => (
                  <button key={k} onClick={() => setVolKey(k)}
                    style={{
                      fontSize: 12, padding: "6px 12px", borderRadius: 99, cursor: "pointer",
                      border: `1px solid ${k === volKey ? C.gold : C.line}`,
                      background: k === volKey ? "rgba(232,184,75,0.12)" : "transparent",
                      color: k === volKey ? C.gold : C.faded, fontWeight: 600,
                    }}>
                    {v.short}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 11, color: C.faded, marginTop: 10, fontFamily: SERIF, fontStyle: "italic", textAlign: "center" }}>
                “It did work according to their faith and diligence.”
              </div>
            </div>

            {/* daily quests */}
            <div style={{ ...card, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                <span style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 700 }}>Today's quests</span>
                <span style={{ fontSize: 12, color: questsDone === QUESTS.length ? C.sage : C.faded }}>
                  {questsDone}/{QUESTS.length} {questsDone === QUESTS.length ? "· perfect day ✦" : ""}
                </span>
              </div>
              {QUESTS.map((q) => {
                const done = !!todayQ[q.id];
                return (
                  <button key={q.id} onClick={() => toggleQuest(q)}
                    style={{
                      display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left",
                      padding: "12px 12px", marginBottom: 8, borderRadius: 12, cursor: "pointer",
                      background: done ? "rgba(143,190,159,0.10)" : C.panel2,
                      border: `1px solid ${done ? C.sage : C.line}`,
                      color: C.parchment, transition: "all 150ms ease",
                    }}>
                    <span style={{ fontSize: 20 }}>{q.icon}</span>
                    <span style={{ flex: 1, fontSize: 14, textDecoration: done ? "line-through" : "none", opacity: done ? 0.65 : 1 }}>
                      {q.label}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: done ? C.sage : C.gold }}>
                      {done ? "✓" : `+${q.xp}`}
                    </span>
                  </button>
                );
              })}
              <div style={{ fontSize: 11, color: C.faded, marginTop: 4 }}>
                Marking a chapter in the Read tab completes your reading quest automatically.
              </div>
            </div>
          </>
        )}

        {/* ── READ ── */}
        {tab === "read" && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {Object.entries(VOLUMES).map(([k, v]) => (
                <button key={k} onClick={() => { setVolKey(k); setOpenBook(null); }}
                  style={{
                    flex: 1, fontSize: 12, padding: "9px 4px", borderRadius: 12, cursor: "pointer", fontWeight: 700,
                    border: `1px solid ${k === volKey ? C.gold : C.line}`,
                    background: k === volKey ? "rgba(232,184,75,0.12)" : C.panel,
                    color: k === volKey ? C.gold : C.faded,
                  }}>
                  {v.label}
                </button>
              ))}
            </div>

            {VOLUMES[volKey].books.map(([name, n]) => {
              const read = bookProgress(data, volKey, name, n);
              const open = openBook === name;
              const complete = read === n;
              return (
                <div key={name} style={{ ...card, marginBottom: 10, overflow: "hidden" }}>
                  <button onClick={() => setOpenBook(open ? null : name)}
                    style={{ display: "flex", alignItems: "center", width: "100%", padding: "13px 14px", background: "transparent", border: "none", color: C.parchment, cursor: "pointer", textAlign: "left" }}>
                    <span style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 700, flex: 1, color: complete ? C.sage : C.parchment }}>
                      {complete ? "✦ " : ""}{name}
                    </span>
                    <span style={{ fontSize: 12, color: C.faded, marginRight: 10 }}>{read}/{n}</span>
                    <span style={{ color: C.faded, transform: open ? "rotate(90deg)" : "none", transition: "transform 150ms" }}>›</span>
                  </button>
                  <div style={{ height: 3, background: C.panel2 }}>
                    <div style={{ height: "100%", width: `${(read / n) * 100}%`, background: complete ? C.sage : C.gold, transition: "width 300ms" }} />
                  </div>
                  {open && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(44px, 1fr))", gap: 6, padding: 12 }}>
                      {Array.from({ length: n }, (_, i) => i + 1).map((ch) => {
                        const done = !!data.chapters[`${volKey}|${name}|${ch}`];
                        return (
                          <button key={ch} onClick={() => toggleChapter(volKey, name, ch)}
                            aria-label={`${name} chapter ${ch}${done ? ", read" : ""}`}
                            style={{
                              height: 40, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700,
                              border: `1px solid ${done ? C.gold : C.line}`,
                              background: done ? "rgba(232,184,75,0.18)" : C.panel2,
                              color: done ? C.gold : C.faded,
                            }}>
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {/* ── JOURNAL ── */}
        {tab === "journal" && (
          <>
            <div style={{ ...card, padding: 14, marginBottom: 14 }}>
              <div style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 700, marginBottom: 10 }}>New reflection</div>
              <input
                value={draft.ref}
                onChange={(e) => setDraft({ ...draft, ref: e.target.value })}
                placeholder="Verse or chapter (e.g., Alma 32:21)"
                style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 10, border: `1px solid ${C.line}`, background: C.panel2, color: C.parchment, fontSize: 14, marginBottom: 8, outline: "none" }}
              />
              <textarea
                value={draft.text}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                placeholder="What stood out to you today? What did you feel or learn?"
                rows={4}
                style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 10, border: `1px solid ${C.line}`, background: C.panel2, color: C.parchment, fontSize: 14, resize: "vertical", outline: "none", fontFamily: "inherit" }}
              />
              <button onClick={saveJournal} disabled={!draft.text.trim()}
                style={{
                  marginTop: 10, width: "100%", padding: "11px 0", borderRadius: 12, border: "none", cursor: draft.text.trim() ? "pointer" : "default",
                  background: draft.text.trim() ? `linear-gradient(90deg, ${C.goldDim}, ${C.gold})` : C.panel2,
                  color: draft.text.trim() ? "#1c1608" : C.faded, fontWeight: 800, fontSize: 14,
                }}>
                Save reflection {!todayQ.journal && draft.text.trim() ? "(+20 XP)" : ""}
              </button>
            </div>

            {data.journal.length === 0 && (
              <div style={{ textAlign: "center", color: C.faded, fontSize: 13, padding: "24px 12px", fontFamily: SERIF, fontStyle: "italic" }}>
                Your small plates are empty. Write your first impression after today's reading.
              </div>
            )}
            {data.journal.map((e) => (
              <div key={e.id} style={{ ...card, padding: 14, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: C.gold, fontWeight: 700 }}>{e.ref || "Reflection"}</span>
                  <span style={{ fontSize: 11, color: C.faded }}>{e.date}</span>
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{e.text}</div>
                <button onClick={() => deleteEntry(e.id)}
                  style={{ marginTop: 8, background: "none", border: "none", color: C.faded, fontSize: 11, cursor: "pointer", padding: 0, textDecoration: "underline" }}>
                  Delete
                </button>
              </div>
            ))}
          </>
        )}

        {/* ── BADGES ── */}
        {tab === "badges" && (
          <>
            <div style={{ ...card, padding: 14, marginBottom: 14, display: "flex", justifyContent: "space-around", textAlign: "center" }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.gold, fontFamily: SERIF }}>{totalChaptersRead(data)}</div>
                <div style={{ fontSize: 11, color: C.faded }}>chapters read</div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.ember, fontFamily: SERIF }}>{data.bestStreak}</div>
                <div style={{ fontSize: 11, color: C.faded }}>best streak</div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.sage, fontFamily: SERIF }}>{data.journal.length}</div>
                <div style={{ fontSize: 11, color: C.faded }}>reflections</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {BADGES.map((b) => {
                const got = data.badges.includes(b.id);
                return (
                  <div key={b.id} style={{
                    ...card, padding: "14px 12px", textAlign: "center",
                    borderColor: got ? C.gold : C.line, opacity: got ? 1 : 0.55,
                  }}>
                    <div style={{ fontSize: 28, filter: got ? "none" : "grayscale(1)" }}>{b.icon}</div>
                    <div style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 700, color: got ? C.gold : C.parchment, margin: "6px 0 3px" }}>{b.name}</div>
                    <div style={{ fontSize: 11, color: C.faded, lineHeight: 1.4 }}>{b.desc}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 86, left: "50%", transform: "translateX(-50%)",
          background: C.gold, color: "#1c1608", fontWeight: 800, fontSize: 13,
          padding: "10px 18px", borderRadius: 99, boxShadow: "0 6px 24px rgba(0,0,0,0.4)", zIndex: 50, whiteSpace: "nowrap",
        }}>
          {toast}
        </div>
      )}

      {/* bottom nav */}
      <nav style={{
        position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(16,26,46,0.96)",
        borderTop: `1px solid ${C.line}`, backdropFilter: "blur(8px)", zIndex: 40,
      }}>
        <div style={{ maxWidth: 460, margin: "0 auto", display: "flex" }}>
          {[
            ["home", "🏠", "Home"],
            ["read", "📖", "Read"],
            ["journal", "✍️", "Journal"],
            ["badges", "🏅", "Badges"],
          ].map(([id, icon, label]) => (
            <button key={id} onClick={() => setTab(id)}
              style={{
                flex: 1, padding: "10px 0 12px", background: "none", border: "none", cursor: "pointer",
                color: tab === id ? C.gold : C.faded,
              }}>
              <div style={{ fontSize: 18, filter: tab === id ? "none" : "grayscale(0.6)" }}>{icon}</div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.5 }}>{label}</div>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
