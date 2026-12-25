// Scenarios page, Material 3: a clickable prototype composed ONLY from SUI
// components (the live bundle, window.SUI) and SUI theme tokens. No CSS of its
// own. Sample data; money is integer cents end to end, formatted at the view.
//
// RULE (Adlai, 2026-12-18): "I'm going to build you a clickable prototype using
// only SUI components so that when we come to an agreement, I can remaster this
// to code using just SUI components without a gap." Every part is an extant SUI
// component, or a marked placeholder (GapBox) that SUI builds later.
(() => {
  const S = window.SUI;
  const L = S.lib;
  const B = window.Builders;
  const h = htm.bind(React.createElement);
  const { useState, useMemo, useEffect } = React;

  // A plain React boundary. Slot content wrapped in it keeps one React root,
  // so the SUI parts inside keep their state across renders (a drag survives).
  const Slot = ({ children }) => h`<${React.Fragment}>${children}<//>`;
  // Each SUI component as a React one whose children sit in a Slot: every SUI
  // part then mounts once and only its props change on a render.
  const wrapped = new Map();
  const U = new Proxy({}, {
    get: (_, name) => {
      if (!wrapped.has(name)) {
        const Comp = S[name];
        if (!Comp) throw new Error(`SUI has no ${String(name)}`);
        const W = ({ children, ...rest }) =>
          React.createElement(Comp, rest, children === undefined ? undefined : React.createElement(Slot, null, children));
        W.displayName = `U.${String(name)}`;
        wrapped.set(name, W);
      }
      return wrapped.get(name);
    },
  });

  // ---------- sample model (pure) ----------
  const DAY = 86_400_000;
  const TODAY = Date.UTC(2026, 11, 18);
  const CHANGE = Date.UTC(2027, 0, 1);
  const HORIZONS = [
    { value: "3m", label: "3m", days: 91 },
    { value: "6m", label: "6m", days: 182 },
    { value: "1y", label: "1y", days: 365 },
    { value: "2y", label: "2y", days: 730 },
  ];
  const OPENING = 42_000_000;
  const BURDEN_PCT = 115;

  const BASELINE = [
    { id: "senior", name: "Senior tech", group: "field", pay: 9_200_000, heads: 3, range: [8_000_000, 10_500_000] },
    { id: "tech", name: "Field tech", group: "field", pay: 6_800_000, heads: 6, range: [5_800_000, 7_800_000] },
    { id: "apprentice", name: "Apprentice", group: "field", pay: 4_400_000, heads: 4, range: [3_800_000, 5_000_000] },
    { id: "office", name: "Office manager", group: null, pay: 7_200_000, heads: 1, range: [6_500_000, 8_500_000] },
    { id: "dispatch", name: "Dispatcher", group: null, pay: 5_200_000, heads: 2, range: [4_600_000, 6_000_000] },
  ];
  const GROUPS = { field: "Field crew" };

  // A scenario is a list of dated changes. A change edits roles (pay, heads,
  // name, range) and can add roles, from its day on.
  const SCENARIOS = [
    { id: "baseline", label: "Baseline", events: [] },
    { id: "hire", label: "Hire two techs", events: [{ id: "hire-1", at: CHANGE, edits: { tech: { heads: 8 } }, adds: [] }] },
    { id: "raise", label: "Raise the crew", events: [{ id: "raise-1", at: CHANGE, edits: { tech: { pay: 7_400_000 }, apprentice: { pay: 4_800_000 } }, adds: [] }] },
  ];
  const sorted = (events) => [...events].sort((a, b) => a.at - b.at);
  const applyEvent = (roles, e) => [...roles, ...e.adds].map((r) => ({ ...r, ...(e.edits[r.id] ?? {}) }));
  const rosterAt = (events, t) => sorted(events).filter((e) => e.at <= t).reduce(applyEvent, BASELINE);

  const annualCost = (roles) => roles.reduce((s, r) => s + r.pay * r.heads, 0);
  const payrollRun = (roles) => Math.round((annualCost(roles) * BURDEN_PCT) / 100 / 26);
  // Revenue on weekdays with a seasonal swing; rent on the 1st; payroll every other Friday.
  const dayFlow = (t, events) => {
    const d = new Date(t);
    const dow = d.getUTCDay();
    const doy = Math.floor((t - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY);
    const season = 100 + Math.round(14 * Math.sin((2 * Math.PI * (doy - 60)) / 365));
    const revenue = dow === 0 || dow === 6 ? 0 : Math.round((640_000 * season) / 100);
    const rent = d.getUTCDate() === 1 ? 1_500_000 : 0;
    const payday = dow === 5 && Math.floor((t - TODAY) / (7 * DAY)) % 2 === 0;
    return revenue - rent - (payday ? payrollRun(rosterAt(events, t)) : 0);
  };
  const balances = (days, events) =>
    Array.from({ length: days }, (_, i) => TODAY + i * DAY).reduce(
      (acc, t) => [...acc, (acc.length ? acc[acc.length - 1] : OPENING) + dayFlow(t, events)],
      [],
    );
  const firstBelow = (line, floor) => line.findIndex((b) => b < floor);
  const perMonth = (line) => Math.round(((line[line.length - 1] - line[0]) * 30) / line.length);
  const spreadAt = (i) => Math.round(260_000 * Math.sqrt(i));
  const dayOf = (raw) => Math.round(+raw / DAY) * DAY;
  let minted = 0;
  const mint = (p) => `${p}-${Date.now().toString(36)}-${(minted += 1)}`;

  // ---------- formatting (view only) ----------
  const k = (cents) => {
    const v = Math.abs(cents) / 100_000;
    if (v >= 1000) return `$${Math.round(v / 10) / 100}M`;
    return `$${v >= 100 ? Math.round(v) : Math.round(v * 10) / 10}k`;
  };
  const signedK = (cents) => (cents === 0 ? "$0" : `${cents > 0 ? "+" : "−"}${k(cents)}`);
  const perMo = (cents) => `${signedK(cents)}/mo`;
  const dayLabel = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const heads = (n) => `${n} ${n === 1 ? "head" : "heads"}`;

  const TABS = [
    { id: "payroll", label: "Payroll", color: "var(--sui-series-1)" },
    { id: "contracts", label: "Contracts", color: "var(--sui-series-2)" },
    { id: "hourly", label: "Hourly", color: "var(--sui-series-3)" },
    { id: "licenses", label: "Licenses", color: "var(--sui-series-4)" },
    { id: "divisions", label: "Divisions", color: "var(--sui-series-5)" },
    { id: "capex", label: "CapEx", color: "var(--sui-series-6)" },
  ];
  const LEAD = [{ id: "compare", label: "Compare", color: "var(--sui-text-muted)" }];
  const NAV = ["Briefing", "Timeline", "Scenarios", "Import", "Fit", "Reports"];
  const COMPANIES = [{ id: "riverbend", label: "Riverbend Mechanical" }, { id: "northside", label: "Northside Plumbing" }];

  // ---------- one plot lock for the page (shared x scale, hover, labels) ----------
  const lock = L.createPlotLock({ labels: "shared" });

  // The lock's label mode is a Solid signal; React reads it on resize.
  const useLabelMode = () => {
    const [mode, setMode] = useState("right");
    useEffect(() => {
      const read = () => requestAnimationFrame(() => setMode(lock.labelMode()));
      read();
      const id = setInterval(read, 600);
      window.addEventListener("resize", read);
      return () => { clearInterval(id); window.removeEventListener("resize", read); };
    }, []);
    return mode;
  };

  // ---------- chart state SUI's hooks keep (Solid signals, read into React) ----------
  const { createRoot, createSignal, createEffect } = S.solid;
  const sameFit = (a, b) => a === b || (a !== null && b !== null && a.min === b.min && a.max === b.max);

  // One y-axis: SUI's water marks + strategy over a fitted extent in whole dollars.
  const makeAxis = () =>
    createRoot(() => {
      const [fitted, setFitted] = createSignal(null, { equals: sameFit });
      const axis = L.createYAxisStrategy(fitted, L.createAxisWaterMarks(fitted));
      let listener = () => {};
      const snap = () => ({ mode: axis.mode(), domain: axis.domain(), lock: axis.lock(), open: axis.dialogOpen() });
      createEffect(() => listener(snap()));
      return { axis, setFitted, snap, listen: (f) => { listener = f; } };
    });
  const cashAxis = makeAxis();
  const payAxis = makeAxis();

  // The hovered day (UTC ms) the plot lock shares between the charts.
  const hover = createRoot(() => {
    let listener = () => {};
    createEffect(() => listener(lock.hovered()?.at ?? null));
    return { listen: (f) => { listener = f; } };
  });

  const useSolid = (source, initial) => {
    const [v, setV] = useState(initial);
    useEffect(() => source.listen(setV), []);
    return v;
  };

  /** The axis's SUI controls for a frame, the dialog, and the domain in cents. */
  const axisView = (a, snap) => ({
    control: { mode: snap.mode, onModeChange: a.axis.setMode, onPress: a.axis.press },
    dialog: h`<${U.YAxisLockDialog} open=${snap.open} lock=${snap.lock} onClose=${a.axis.closeDialog} onLock=${a.axis.setLock} />`,
    cents: snap.domain === null ? null : [snap.domain[0] * 100, snap.domain[1] * 100],
  });
  // A numbered mark for an item on the gap list (Adlai, 2026-12-18): SUI's own placeholder.
  const gap = (n, title, nearest, kind = "visual") =>
    h`<${U.GapBox} key=${`gap-${n}`} title=${`${n}. ${title}`} kind=${kind} nearest=${nearest} />`;
  const dollarsFit = (values) => ({ min: Math.floor(Math.min(...values) / 100), max: Math.ceil(Math.max(...values) / 100) });

  // ---------- the payroll Changes panel ----------
  function PayrollChanges({ roles, savedRoles, patch, resetRole, openRole, toolbar, openGroup, setOpenGroup, readAt, later, pickChange }) {
    const savedOf = (r) => savedRoles.find((s) => s.id === r.id) ?? { ...r, heads: 0 };
    const axisOf = (rs) => [Math.min(...rs.map((r) => Math.min(r.range[0], r.pay))), Math.max(...rs.map((r) => Math.max(r.range[1], r.pay)))];
    const roleMenu = (r) => [
      { id: "details", label: "Name and range…" },
      { id: "reset", label: "Reset" },
    ];
    const roleRow = (r, axis) => {
      const s = savedOf(r);
      const changed = r.pay !== s.pay || r.heads !== s.heads || r.name !== s.name;
      const isNew = !BASELINE.some((b) => b.id === r.id);
      return h`<${U.StackedRolePayRow} key=${r.id}
        name=${r.name} badge=${isNew ? "New" : undefined} value=${r.pay} saved=${isNew ? undefined : s.pay} range=${r.range} axis=${axis}
        format=${k} step=${100_000} amount=${k(r.pay)}
        delta=${r.pay !== s.pay ? signedK(r.pay - s.pay) : undefined}
        heads=${r.heads} changed=${changed}
        offRange=${r.pay < r.range[0] || r.pay > r.range[1]}
        menu=${roleMenu(r)}
        onMenu=${(id) => (id === "reset" ? resetRole(r.id) : openRole(r))}
        onMove=${(v) => patch(r.id, { pay: Math.round(v / 100_000) * 100_000 })}
        onCommit=${(v) => patch(r.id, { pay: Math.round(v / 100_000) * 100_000 })}
        onType=${(text) => {
          const n = Number(String(text).replace(/[^0-9.]/g, ""));
          if (n > 0) patch(r.id, { pay: Math.round(n * (/k/i.test(text) ? 100_000 : 100)) });
        }}
        onHeads=${(n) => patch(r.id, { heads: Math.max(0, n) })} />`;
    };
    const panelAxis = axisOf(roles);
    const groups = [...new Set(roles.map((r) => r.group).filter(Boolean))];
    const solo = roles.filter((r) => !r.group);
    const groupRow = (g) => {
      const rs = roles.filter((r) => r.group === g);
      const ss = rs.map(savedOf);
      const n = rs.reduce((a, r) => a + r.heads, 0);
      const sn = ss.reduce((a, r) => a + r.heads, 0);
      const mean = Math.round(annualCost(rs) / Math.max(1, n));
      const savedMean = Math.round(annualCost(ss) / Math.max(1, sn));
      const open = openGroup === g;
      return h`<${React.Fragment} key=${g}>
        <${U.StackedGroupPayRow} name=${GROUPS[g]} value=${mean} saved=${savedMean}
          range=${[Math.min(...rs.map((r) => r.range[0])), Math.max(...rs.map((r) => r.range[1]))]}
          axis=${panelAxis} format=${k} amount=${k(mean)}
          delta=${mean !== savedMean ? signedK(mean - savedMean) : undefined}
          heads=${n} changed=${mean !== savedMean || n !== sn}
          expanded=${open} onToggle=${() => setOpenGroup(open ? null : g)}
          menu=${[{ id: "add", label: "Add role" }, { id: "reset", label: "Reset" }]}
          onMenu=${(id) => (id === "add" ? openRole(null, g) : rs.forEach((r) => resetRole(r.id)))} />
        ${open ? h`<${U.PayRowIndent}>${rs.map((r) => roleRow(r, axisOf(rs)))}<//>` : null}
      <//>`;
    };
    const cost = annualCost(roles) - annualCost(savedRoles);
    return h`<${U.FillColumn}>
      ${toolbar}
      <${U.SpreadRow}>
        <${U.Tooltip} content=${`Payroll ${k(annualCost(roles))}/yr, ${signedK(cost)} vs saved`} triggerAs="span">
          <${U.ClusterRow}>
            <${U.MutedBody}>${`${dayLabel(readAt)}: ${k(annualCost(roles))} a year, ${heads(roles.reduce((n, r) => n + r.heads, 0))}`}<//>
            <${U.SignedChangeLine} value=${annualCost(BASELINE) - annualCost(roles)}>${annualCost(roles) === annualCost(BASELINE) ? "no change" : `${signedK(annualCost(roles) - annualCost(BASELINE))} vs baseline`}<//>
          <//>
        <//>
        <${U.TooltipIconButton} icon="plus" label="Add a role" onClick=${() => openRole(null, "")} />
      <//>
      <${U.PayRowList}>
        ${groups.map(groupRow)}
        ${solo.map((r) => roleRow(r, panelAxis))}
        ${later.length ? h`<${U.TightStack} key="later">
          <${U.SectionLabel}>Starts later<//>
          <${U.ChipCluster}>${later.map((l) => h`<${U.SmallOutlinedButton} key=${l.role.id} onClick=${() => pickChange(l.change)}>${`${l.role.name} · ${dayLabel(l.at)}`}<//>`)}<//>
        <//>` : null}
      <//>
    <//>`;
  }

  // ---------- the page ----------
  function App() {
    const [theme, setTheme] = useState("m3-light");
    const [themePref, setThemePref] = useState("m3-light");
    const [company, setCompany] = useState("riverbend");
    const [horizon, setHorizon] = useState("1y");
    const [scenarioId, setScenarioId] = useState("hire");
    const [savedById, setSavedById] = useState(() => Object.fromEntries(SCENARIOS.map((s) => [s.id, s.events])));
    // Undo (gap 6, SUI UndoRedoControl + undoHistory): the payroll edits keep a history.
    const [hist, setHist] = useState(() => L.createUndoHistory(savedById.hire));
    const events = hist.present;
    const setEvents = (next) => setHist((h0) => L.pushHistory(h0, next));
    // One drag is one undo step: its first move pushes, the rest replace the present.
    const dragging = React.useRef(false);
    const [selId, setSelId] = useState("hire-1");
    const [tab, setTab] = useState("payroll");
    const [openGroup, setOpenGroup] = useState(null);
    const [emphasis, setEmphasis] = useState(null);
    const [floor, setFloor] = useState(15_000_000);
    const [goalMonths, setGoalMonths] = useState(12);
    // Dialogs: role details, a number edit (goal or floor), settings.
    const [roleDlg, setRoleDlg] = useState(null);
    const [numDlg, setNumDlg] = useState(null);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [gapPage, setGapPage] = useState(null);
    const blockedDay = React.useRef(null);
    // Gap 2: a change dragged onto a day that has one stays put, and says why once the drag ends.
    const endMove = () => {
      dragging.current = false;
      if (blockedDay.current === null) return;
      notify(`That change cannot move to ${dayLabel(blockedDay.current)}: another change is already on that day.`, "warning");
      blockedDay.current = null;
    };
    const [notes, setNotes] = useState([{ id: "n0", title: "Imported 41 payments from QuickBooks.", when: "Today 9:12", read: false, tone: "info" }]);
    const [, setTick] = useState(0);
    const labelMode = useLabelMode();

    useEffect(() => {
      const mq = matchMedia("(prefers-color-scheme: dark)");
      const apply = () => setTheme(themePref === "system" ? (mq.matches ? "m3-dark" : "m3-light") : themePref);
      apply();
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }, [themePref]);
    useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

    // Feedback from an action is a notification: a toast now, and a row in the bell.
    const notify = (title, variant = "success", keep = true) => {
      L.showToast({ title, variant });
      if (keep) setNotes((ns) => [{ id: mint("n"), title, when: "Just now", read: false, tone: variant === "warning" ? "warning" : "info" }, ...ns]);
    };
    const notHere = (what) => notify(`${what} is not part of this prototype.`, "info", false);

    const saved = savedById[scenarioId];
    const dirty = JSON.stringify(events) !== JSON.stringify(saved);
    const days = HORIZONS.find((x) => x.value === horizon).days;
    const ordered = sorted(events);
    const sel = events.find((e) => e.id === selId) ?? null;
    const readAt = sel?.at ?? TODAY;

    const fold = useMemo(() => {
      const base = balances(days, []);
      const scen = balances(days, events);
      const cells = L.dailyCells(new Date(TODAY), new Date(TODAY + (days - 1) * DAY)).map((c, i) => ({
        ...c, balanceCents: scen[i], cashflowCents: i ? scen[i] - scen[i - 1] : 0,
      }));
      return { base, scen, cells };
    }, [days, events]);

    // The baseline is no scenario: the menu's none row ("Baseline") picks it.
    const NONE = L.DIRTY_COMBO_NONE_ID;
    const items = SCENARIOS.filter((s) => s.id !== "baseline").map((s) => ({ id: s.id, label: s.label, color: "var(--sui-primary)" }));
    const comboId = scenarioId === "baseline" ? NONE : scenarioId;
    const view = L.dirtyComboModel(items, comboId, JSON.stringify(events), JSON.stringify(saved));

    const select = (picked) => {
      const id = picked === NONE ? "baseline" : picked;
      setScenarioId(id);
      setHist(L.createUndoHistory(savedById[id]));
      setSelId(sorted(savedById[id])[0]?.id ?? null);
    };
    const save = () => {
      setSavedById({ ...savedById, [scenarioId]: events });
      notify(`Saved ${SCENARIOS.find((s) => s.id === scenarioId).label} with its payroll changes.`);
    };
    const reset = () => {
      setEvents(saved);
      setSelId(sorted(saved)[0]?.id ?? null);
    };

    // ---- payroll changes: add, move, remove, edit ----
    const addChange = (at) => {
      const day = dayOf(at);
      const there = events.find((e) => e.at === day);
      if (there) return setSelId(there.id);
      const e = { id: mint("chg"), at: day, edits: {}, adds: [] };
      setEvents([...events, e]);
      setSelId(e.id);
    };
    const moveChange = (id, at) => {
      const day = dayOf(at);
      if (events.some((e) => e.id !== id && e.at === day)) { blockedDay.current = day; return; }
      blockedDay.current = null;
      const next = events.map((e) => (e.id === id ? { ...e, at: day } : e));
      if (dragging.current) setHist((h0) => ({ ...h0, present: next }));
      else { dragging.current = true; setEvents(next); }
    };
    const removeChange = (id) => {
      const rest = events.filter((e) => e.id !== id);
      setEvents(rest);
      if (selId === id) setSelId(sorted(rest)[0]?.id ?? null);
    };
    // An edit goes on the selected change; with none, it makes one on the default day.
    const onSelected = (f) => {
      const target = sel ?? { id: mint("chg"), at: Math.max(CHANGE, TODAY + DAY), edits: {}, adds: [] };
      const next = f(target);
      setEvents(sel ? events.map((e) => (e.id === sel.id ? next : e)) : [...events, next]);
      if (!sel) setSelId(target.id);
    };
    const patch = (id, p) => onSelected((e) => (e.adds.some((a) => a.id === id)
      ? { ...e, adds: e.adds.map((a) => (a.id === id ? { ...a, ...p } : a)) }
      : { ...e, edits: { ...e.edits, [id]: { ...(e.edits[id] ?? {}), ...p } } }));
    const resetRole = (id) => sel && setEvents(events.map((e) => {
      if (e.id !== sel.id) return e;
      const { [id]: _, ...edits } = e.edits;
      return { ...e, edits };
    }));
    const saveRole = (r) => {
      const range = [Math.round(r.min * 100), Math.round(r.max * 100)];
      if (roleDlg.role) patch(roleDlg.role.id, { name: r.name, range, group: r.group || null });
      else {
        const pay = Math.round((range[0] + range[1]) / 2 / 100_000) * 100_000;
        onSelected((e) => ({ ...e, adds: [...e.adds, { id: mint("role"), name: r.name, group: r.group || null, pay, heads: 1, range }] }));
      }
      setRoleDlg(null);
    };

    // Cash Flow: scenario (focus), baseline (context), P10–P90 band (edges + focus wash), floor.
    const lineIds = { scenario: "Scenario", baseline: "Baseline", band: "P10–P90" };
    const balanceSeries = [
      { id: "p90", tone: "edge", balanceCents: (_, i) => fold.scen[i] + spreadAt(i),
        fill: { baseline: (_, i) => fold.scen[i] - spreadAt(i), tone: "focus" } },
      { id: "p10", tone: "edge", balanceCents: (_, i) => fold.scen[i] - spreadAt(i) },
      { id: "baseline", label: lineIds.baseline, labelPlacement: "right", tone: "context", balanceCents: (_, i) => fold.base[i], layer: "over" },
      { id: "floor", label: "Floor", labelPlacement: "right", tone: "floor", balanceCents: () => floor },
    ];
    const cashLegend = labelMode === "legend"
      ? h`<${U.Legend} items=${[
          { label: lineIds.scenario, color: "var(--sui-primary)", line: true },
          { label: lineIds.baseline, color: "var(--sui-outline)", line: { dash: "6 4" } },
          { label: lineIds.band, color: "var(--sui-primary)" },
        ]} highlightedLabel=${emphasis} onItemHover=${setEmphasis} />`
      : null;

    // Pay Levels: one rail per role, in the role's series colour (SUI railColors "series").
    // The role's pay at the horizon is its named rail; an earlier pay is an unnamed
    // rail in the same colour (colorOf) that empties into it on the change's day.
    const levels = useMemo(() => {
      const stages = [{ at: TODAY, roles: BASELINE }, ...ordered.map((e) => ({ at: e.at, roles: rosterAt(events, e.at) }))];
      const ids = [...new Set(stages.flatMap((st) => st.roles.map((r) => r.id)))];
      const roleAt = (st, id) => st.roles.find((r) => r.id === id);
      const rail = (id, pay) => `${id}@${pay}`;
      const levelsOf = (id) => {
        const held = stages.map((st) => roleAt(st, id)).filter((r) => r && r.heads > 0);
        if (!held.length) return [];
        const last = held[held.length - 1];
        const pays = [last.pay, ...new Set(held.map((r) => r.pay).filter((p) => p !== last.pay))];
        return pays.map((pay, i) => ({
          id: rail(id, pay), value: pay, label: i === 0 ? last.name : "",
          ...(i === 0 ? {} : { colorOf: rail(id, last.pay) }),
          points: stages.map((st) => {
            const r = roleAt(st, id);
            return { at: st.at, count: r && r.pay === pay ? r.heads : 0, names: r ? [r.name] : [] };
          }),
        }));
      };
      const transfers = stages.slice(1).flatMap((st, i) => st.roles.flatMap((r) => {
        const b = roleAt(stages[i], r.id) ?? { ...r, heads: 0 };
        const kept = Math.min(b.heads, r.heads);
        return [
          ...(b.pay !== r.pay && kept > 0 ? [{ at: st.at, from: rail(r.id, b.pay), to: rail(r.id, r.pay), count: kept }] : []),
          ...(r.heads > b.heads ? [{ at: st.at, to: rail(r.id, r.pay), count: r.heads - b.heads }] : []),
          ...(r.heads < b.heads ? [{ at: st.at, from: rail(r.id, b.pay), count: b.heads - r.heads }] : []),
        ];
      }));
      return { levels: ids.flatMap(levelsOf), transfers };
    }, [events]);
    const payLegend = labelMode === "legend"
      ? h`<${U.Legend} items=${L.levelKeyItems(levels.levels)}
          highlightedLabel=${emphasis} onItemHover=${setEmphasis} />`
      : null;
    const mutations = ordered.map((e, i) => ({
      id: e.id, at: e.at, label: "Pay changes",
      details: [dayLabel(e.at), `${Object.keys(e.edits).length + e.adds.length} role changes`],
      dragRange: [new Date((ordered[i - 1]?.at ?? TODAY) + DAY), new Date((ordered[i + 1]?.at ?? TODAY + days * DAY) - DAY)],
    }));

    const activeColor = [...LEAD, ...TABS].find((t) => t.id === tab)?.color;

    // Y-axes: fit each chart's extent; the strategy decides what is drawn.
    useEffect(() => {
      cashAxis.setFitted(dollarsFit([...fold.scen.map((b, i) => b + spreadAt(i)), ...fold.scen.map((b, i) => b - spreadAt(i)), ...fold.base, floor]));
    }, [fold, floor]);
    useEffect(() => {
      payAxis.setFitted(dollarsFit(levels.levels.map((l) => l.value)));
    }, [levels]);
    const cashSnap = useSolid(cashAxis, cashAxis.snap());
    const paySnap = useSolid(payAxis, payAxis.snap());
    const cashY = axisView(cashAxis, cashSnap);
    const payY = axisView(payAxis, paySnap);

    // The readouts: the hovered day on both charts; with no hover, the horizon's last day.
    const at = useSolid(hover, null);
    const hi = at === null ? -1 : Math.round((at - TODAY) / DAY);
    const i = hi >= 0 && hi < days ? hi : days - 1;
    const atDay = TODAY + i * DAY;
    const cashReadout = {
      date: dayLabel(atDay), value: k(fold.scen[i]),
      change: fold.scen[i] === fold.base[i] ? undefined
        : { text: `${signedK(fold.scen[i] - fold.base[i])} vs baseline`, tone: fold.scen[i] < fold.base[i] ? "down" : "up" },
    };
    const payAt = annualCost(rosterAt(events, atDay));
    const payDelta = payAt - annualCost(BASELINE);
    const payReadout = {
      date: dayLabel(atDay), value: `${k(payAt)}/yr`,
      change: payDelta === 0 ? undefined : { text: `${signedK(payDelta)}/yr`, tone: payDelta > 0 ? "down" : "up" },
    };

    const upper = h`<${U.FixedAxisFramedCashflowScrubChart}
      cells=${fold.cells} plotLock=${lock} lineTone="focus" lineLabel=${lineIds.scenario} lineLabelPlacement="right"
      balanceSeries=${balanceSeries} chartHeight="fill" showGridlines hover scrub=${false}
      emphasis=${emphasis} onEmphasis=${setEmphasis} yAxisMode=${cashSnap.mode}
      yMin=${cashY.cents?.[0]} yMax=${cashY.cents?.[1]}
      markers=${ordered.map((e) => ({ index: Math.round((e.at - TODAY) / DAY), label: "Pay changes", variant: "rule" }))} />`;

    const builder = tab !== "payroll" && tab !== "compare" ? B.chart(U, tab, TODAY, days, () => setTick((t) => t + 1)) : null;
    const lowerBody = tab === "payroll"
      ? h`<${U.LevelsTimeline} levels=${levels.levels} transfers=${levels.transfers}
          mutations=${mutations} selectedMutationId=${selId ?? undefined}
          onSelectMutation=${setSelId} onMoveMutation=${moveChange} onMoveMutationEnd=${endMove} onPick=${addChange}
          pickAt=${(raw) => dayOf(raw)}
          domain=${[new Date(TODAY), new Date(TODAY + (days - 1) * DAY)]} plotLock=${lock}
          formatValue=${k} emphasis=${emphasis} onEmphasis=${setEmphasis}
          railColors="series" today=${TODAY}
          formatFlag=${(t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
          valueDomain=${payY.cents ?? undefined} />`
      : tab === "compare"
        ? h`<${U.MutedEmptyState} title="No builder chart on Compare" message="Open a builder tab to see its chart here, on the same time axis as Cash Flow." />`
        : builder.body;
    const lowerTitle = tab === "payroll" ? "Pay Levels" : tab === "compare" ? "Builder chart" : builder.title;

    const charts = h`<${Slot}>
      <${U.StackedChartFrame} title="Cash Flow" height="fill" legend=${cashLegend} panelControls
        yAxis=${cashY.control} readout=${cashReadout}
        weights=${[1, 1]} split=${{ upperBorder: "var(--sui-border)", lowerBorder: activeColor }}
        lower=${{
          title: h`<${Slot}><${U.ClusterRow}><${U.Dot} color=${activeColor} size=${10} /><${U.TextTitle}>${lowerTitle}<//><//><//>`,
          body: h`<${Slot}>${lowerBody}<//>`,
          legend: tab === "payroll" && payLegend ? h`<${Slot}>${payLegend}<//>` : undefined,
          ...(tab === "payroll" ? { yAxis: payY.control, readout: payReadout } : {}),
        }}>
        <${Slot}>${upper}<//>
      <//>
      ${cashY.dialog}
      ${payY.dialog}
    <//>`;

    // The Changes column: the payroll strip, the Compare tiles, or a builder's cards.
    const toolbar = h`<${U.MutationToolbar} title="Changes"
      changes=${ordered.map((e) => ({ id: e.id, label: dayLabel(e.at), removable: true }))}
      selected=${selId} onSelect=${setSelId} onRemove=${removeChange}
      onAdd=${() => addChange(sel ? Date.UTC(new Date(sel.at).getUTCFullYear(), new Date(sel.at).getUTCMonth() + 1, 1) : CHANGE)}
      onReset=${dirty ? reset : undefined}
      emptyNote="To change payroll, click the Pay Levels chart to say when." />`;
    const compareTiles = h`<${U.FillColumn}>
      <${U.TextTitle}>Scenarios<//>
      <${U.MutedBody}>Each saved scenario against the floor. Open one to plan its changes.<//>
      <${U.CardGrid}>${SCENARIOS.map((s) => {
        const line = s.id === scenarioId ? fold.scen : balances(days, savedById[s.id]);
        const out = firstBelow(line, floor);
        return h`<${U.SeriesTile} key=${s.id} title=${s.label}
          subtitle=${s.id === "baseline" ? "No changes" : `${savedById[s.id].length} payroll change${savedById[s.id].length === 1 ? "" : "s"}`}
          flag=${out >= 0 ? { label: `Floor ${dayLabel(TODAY + out * DAY)}`, tone: "violation" } : undefined}
          stats=${[{ label: "Low", value: k(Math.min(...line)) }, { label: "End", value: k(line[line.length - 1]) }]}
          onOpen=${() => { select(s.id === "baseline" ? NONE : s.id); setTab("payroll"); }}>
          <${U.Sparkline} values=${line.filter((_, j) => j % 7 === 0)} floor=${floor} width="fill" height=${40} endDot />
        <//>`;
      })}<//>
    <//>`;
    const side = h`<${Slot}>
      <${U.TabTray} aria-label="Scenarios" overflow lead=${LEAD} tabs=${TABS} value=${tab} onChange=${setTab}>
        <${Slot}>${tab === "payroll"
          ? h`<${PayrollChanges} roles=${rosterAt(events, readAt)} savedRoles=${rosterAt(saved, readAt)}
              patch=${patch} resetRole=${resetRole} toolbar=${toolbar} readAt=${readAt}
              openRole=${(role, group) => setRoleDlg({ role, group })}
              openGroup=${openGroup} setOpenGroup=${setOpenGroup}
              later=${ordered.filter((e) => e.at > readAt).flatMap((e) => e.adds.map((role) => ({ role, at: e.at, change: e.id })))}
              pickChange=${setSelId} />`
          : tab === "compare" ? compareTiles
          : h`<${U.FillColumn}>
              ${B.toolbar(U, tab, () => setTick((t) => t + 1))}
              ${{ contracts: "ContractTypeCard", divisions: "DivisionCard", capex: "AssetCard" }[tab]
                ? gap(3, `The app's ${{ contracts: "ContractTypeCard", divisions: "DivisionCard", capex: "AssetCard" }[tab]} (built in the app, not in SUI)`, "CardSurface + MarkedSlider")
                : null}
              ${B.changes(U, tab, () => setTick((t) => t + 1), (text) => notify(text, "info", false))}
            <//>`}<//>
      <//>
    <//>`;

    // The slope rail: goal, gauge, runway. The goal and runway tiles open a number edit.
    const slope = perMonth(fold.scen);
    const baseSlope = perMonth(fold.base);
    const span = Math.max(4_000_000, Math.ceil((Math.max(Math.abs(slope), Math.abs(baseSlope)) * 1.25) / 1_000_000) * 1_000_000);
    const out = firstBelow(fold.scen, floor);
    const goalOut = firstBelow(fold.scen.slice(0, Math.round(goalMonths * 30.4)), floor);
    const runway = out < 0 ? "SOLVENT" : `Below floor ${dayLabel(TODAY + out * DAY)}`;
    const rail = h`<${Slot}>
      <${U.SlopeTilesPanel} title="Cash slope"
        top=${h`<${U.MetricCard} label=${`Runway goal (${goalMonths} mo)`} value=${goalOut < 0 ? "Met" : `Missed ${dayLabel(TODAY + goalOut * DAY)}`}
          color=${goalOut < 0 ? "success" : "danger"} title="Change the runway goal"
          onClick=${() => setNumDlg({ title: "Runway goal", label: "Months", value: goalMonths, min: 1, max: 36, step: 1, save: setGoalMonths })} />`}
        gauge=${h`<${U.GrowCenterColumn}><${U.RateGauge} callouts="dial" ring="thin" domain=${[-span, span]} baseline=${baseSlope}
          value=${slope} label="Scenario" baselineLabel="Baseline" caution=${0} formatScale=${perMo} /><//>`}
        reading=${{ figure: perMo(slope), note: `${signedK(slope - baseSlope)}/mo vs baseline`, color: slope < 0 ? "var(--sui-error)" : "var(--sui-primary)" }}
        bottom=${h`<${U.MetricCard} label=${`Runway to ${k(floor)} over ${horizon}`} value=${runway} color=${out < 0 ? "success" : "danger"}
          title="Change the cash floor the runway is measured to"
          onClick=${() => setNumDlg({ title: "Cash floor", label: "Dollars", value: floor / 100, min: 0, max: 10_000_000, step: 1000, save: (v) => setFloor(v * 100) })} />`} />
    <//>`;

    // Dialogs and toasts: SUI's own.
    const dialogs = h`<${Slot}>
      ${roleDlg ? h`<${U.RoleDetailsDialog} open=${true} onClose=${() => setRoleDlg(null)}
        role=${roleDlg.role
          ? { name: roleDlg.role.name, min: roleDlg.role.range[0] / 100, max: roleDlg.role.range[1] / 100, group: roleDlg.role.group ?? "" }
          : { name: "New role", min: 54_000, max: 66_000, group: roleDlg.group ?? "" }}
        groups=${Object.entries(GROUPS).map(([id, name]) => ({ id, name }))}
        removed=${roleDlg.role ? roleDlg.role.heads === 0 : false}
        onToggleRemoved=${roleDlg.role ? () => { patch(roleDlg.role.id, { heads: roleDlg.role.heads === 0 ? 1 : 0 }); setRoleDlg(null); } : undefined}
        onSave=${saveRole} />` : null}
      ${numDlg ? h`<${U.Modal} open=${true} title=${numDlg.title} onClose=${() => setNumDlg(null)}
        onSubmit=${() => { numDlg.save(numDlg.value); setNumDlg(null); }}
        footer=${h`<${Slot}><${U.ClusterRow}>
          <${U.GhostButton} onClick=${() => setNumDlg(null)}>Cancel<//>
          <${U.PrimaryButton} onClick=${() => { numDlg.save(numDlg.value); setNumDlg(null); }}>Save<//>
        <//><//>`}>
        <${U.ThemedNumberInput} name="number" label=${numDlg.label} value=${() => numDlg.value}
          min=${numDlg.min} max=${numDlg.max} step=${numDlg.step}
          onChange=${(v) => v !== undefined && setNumDlg({ ...numDlg, value: v })} />
      <//>` : null}
      <${U.Modal} open=${gapPage !== null} title=${gapPage ?? ""} onClose=${() => setGapPage(null)}>
        ${gap(8, `The ${gapPage} page (the original prototype has Briefing, Timeline, Compare, Configure, Import)`, "per page, later")}
      <//>
      <${U.Modal} open=${settingsOpen} title="Settings" onClose=${() => setSettingsOpen(false)}
        footer=${h`<${Slot}><${U.PrimaryButton} onClick=${() => setSettingsOpen(false)}>Done<//><//>`}>
        <${U.TightStack}>
          <${U.UnderlineTabs} activeTab="appearance" onTabChange=${(id) => id !== "appearance" && notHere(`The ${id} settings tab`)}
            tabs=${[
              { id: "appearance", label: "Appearance" },
              { id: "company", label: "Company", muted: true, hint: "Not in this prototype" },
              { id: "members", label: "Members", muted: true, hint: "Not in this prototype" },
              { id: "pages", label: "Pages", muted: true, hint: "Not in this prototype" },
            ]} />
          <${U.MutedBody}>Theme: Material 3 from one violet seed, in the light or dark scheme.<//>
          <${U.SegmentedControl} value=${themePref} onValueChange=${setThemePref}
            options=${[{ value: "m3-light", label: "Light" }, { value: "m3-dark", label: "Dark" }, { value: "system", label: "Match system" }]} />
          <${U.MutedBody}>Prototype: a made-up HVAC company. Nothing is saved. Payroll is the working builder; the other tabs show their real layout over mock numbers.<//>
        <//>
      <//>
    <//>`;
    const unread = notes.filter((n) => !n.read).length;

    return h`<${React.Fragment}>
    <${U.AppShell} fixed>
      <${U.AppHeader}>
        <${U.GrowClusterRow}>
          <${U.TextTitle}>thorcasting<//>
          <${U.TitleDropdown} items=${COMPANIES} value=${company}
            onChange=${(id) => { setCompany(id); if (id !== "riverbend") notHere("Switching companies"); }} />
          <${U.GrowBox}>
            <${U.OverflowNav} items=${NAV.map((n) => ({ id: n, label: n, active: n === "Scenarios", onClick: () => n !== "Scenarios" && setGapPage(n) }))} overflowLabel="More" />
          <//>
        <//>
        <${U.ClusterRow}>
          <${U.TooltipIconButton} icon=${theme === "m3-light" ? "dark-mode" : "light-mode"}
            label=${theme === "m3-light" ? "Dark theme" : "Light theme"}
            onClick=${() => setThemePref(theme === "m3-light" ? "m3-dark" : "m3-light")} />
          <${U.NotificationCenter} items=${notes} badgeCount=${unread} label="Notifications"
            emptyLabel="No notifications" onMarkAllRead=${() => setNotes(notes.map((n) => ({ ...n, read: true })))} />
          <${U.TooltipIconButton} icon="gear" label="Settings" onClick=${() => setSettingsOpen(true)} />
          <${U.UserMenu} user=${{ name: "Pat Lee", email: "pat@riverbend.example" }}
            items=${[{ id: "settings", label: "Settings", icon: "gear" }]}
            onSelect=${(id) => id === "settings" && setSettingsOpen(true)}
            onSignIn=${() => notHere("Signing in")} onSignOut=${() => notHere("Signing out")} />
        <//>
      <//>
      <${U.SubHeader}
        start=${h`<${Slot}><${U.ScenarioComboBox} size="title" items=${items} selectedId=${comboId} view=${view}
          onSelect=${select} onSave=${save} onReset=${reset} onDelete=${() => notHere("Deleting a scenario")} hideReference /><//>`}
        end=${h`<${Slot}><${U.ClusterRow}>
          <${U.UndoRedoControl} canUndo=${L.canUndo(hist)} canRedo=${L.canRedo(hist)}
            onUndo=${() => setHist(L.undoHistory)} onRedo=${() => setHist(L.redoHistory)} />
          <${U.SegmentedControl} size="sm" value=${horizon} onValueChange=${setHorizon} options=${HORIZONS} />
          <${U.SmallOutlinedButton} disabled=${dirty || scenarioId === "baseline"} onClick=${() => notHere("Promoting a scenario")}>Promote<//>
          <${U.SmallOutlinedButton} onClick=${() => notHere("The Timeline page")}>Open in Timeline<//>
        <//><//>`} />
      <${U.AppMain} padded belowSubHeader>
        <${U.ViewportColumn}>
          <${U.ScenarioBoardGrid} side=${side} charts=${charts} rail=${rail} />
        <//>
      <//>
      ${dialogs}
      <${U.PageShortcuts} shortcuts=${(() => {
        const order = sorted(events);
        const at = order.findIndex((e) => e.id === selId);
        const step = (d) => order.length && setSelId(order[Math.min(order.length - 1, Math.max(0, (at < 0 ? 0 : at + d)))].id);
        const lastDay = order.length ? order[order.length - 1].at : Math.max(CHANGE, TODAY + DAY);
        return [
          { key: "[", label: "Previous change", run: () => step(-1), group: "Changes" },
          { key: "]", label: "Next change", run: () => step(1), group: "Changes" },
          { key: "n", label: "New change, a month after the last", run: () => addChange(lastDay + 30 * DAY), group: "Changes" },
          { key: "u", label: "Undo", run: () => setHist(L.undoHistory), group: "Edit" },
          { key: "s", label: "Save the scenario", run: () => dirty && save(), group: "Edit" },
        ];
      })()} />
    <//>
    ${React.createElement(S.ToastRegion, null, React.createElement(S.ToastList))}
    <//>`;
  }

  ReactDOM.createRoot(document.getElementById("root")).render(h`<${App} />`);
})();
