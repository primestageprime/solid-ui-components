// The five other builders, as SUI parts over small mock models: each tab's
// chart (SUI StackedTimelineChart) and its Changes panel (SUI cards, number
// inputs, tabs, a toggle). Only Payroll is a working builder; these show the
// real layout of the others. Loaded before app.js; exposes window.Builders.
(() => {
  const h = htm.bind(React.createElement);
  const DAY = 86_400_000;
  const season = (m) => [93, 90, 97, 103, 108, 110, 108, 106, 104, 100, 95, 92][m % 12];
  const usd = (cents) => `$${Math.round(cents / 100).toLocaleString("en-US")}`;
  const k = (cents) => {
    const v = Math.abs(cents) / 100_000;
    return v >= 1000 ? `$${Math.round(v / 10) / 100}M` : `$${v >= 100 ? Math.round(v) : Math.round(v * 10) / 10}k`;
  };

  /** Month starts (UTC ms) from `from` for `days` days. */
  const monthStarts = (from, days) => {
    const d0 = new Date(from);
    const end = from + days * DAY;
    return Array.from({ length: 30 }, (_, i) => Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + i, 1)).filter((t) => t >= from - 31 * DAY && t < end);
  };

  const MODELS = {
    contracts: {
      sub: "types",
      types: [
        { id: "svc", name: "Service agreements", per: 3, avg: 420_000 },
        { id: "rep", name: "Repair jobs", per: 9, avg: 180_000 },
        { id: "ins", name: "Installs", per: 2, avg: 1_150_000 },
      ],
      // Projections: a per-month override of a type's dollars, else per × avg.
      proj: {},
      list: [
        { id: "k1", client: "Northgate Schools", type: "Service agreements", start: "Jan 2027", value: 5_040_000, status: "Signed" },
        { id: "k2", client: "Harbor Clinic", type: "Installs", start: "Feb 2027", value: 1_150_000, status: "Signed" },
        { id: "k3", client: "Elm St Lofts", type: "Repair jobs", start: "Mar 2027", value: 360_000, status: "Quoted" },
        { id: "k4", client: "County Library", type: "Service agreements", start: "Apr 2027", value: 4_200_000, status: "Quoted" },
        { id: "k5", client: "Riverside Diner", type: "Repair jobs", start: "May 2027", value: 180_000, status: "Lead" },
      ],
      strategy: ["even", "front"],
    },
    hourly: {
      cap: 80,
      services: [
        { id: "calls", name: "Service calls", hours: 34, rate: 11_500 },
        { id: "maint", name: "Maintenance visits", hours: 22, rate: 9_500 },
        { id: "eng", name: "Engineering hours", hours: 12, rate: 16_000 },
      ],
    },
    licenses: {
      products: [
        { id: "mon", name: "Remote monitoring", seats: 140, price: 1_900 },
        { id: "app", name: "Customer app", seats: 60, price: 900 },
      ],
    },
    divisions: {
      list: [
        { id: "res", name: "Residential", rev: 5_200_000, exp: 3_900_000 },
        { id: "com", name: "Commercial", rev: 4_800_000, exp: 4_100_000 },
        { id: "plans", name: "Service plans", rev: 1_800_000, exp: 900_000 },
      ],
    },
    capex: {
      assets: [
        { id: "van", name: "Service van", on: true, cost: 5_800_000, month: 3, uses: 2400 },
        { id: "lift", name: "Scissor lift", on: false, cost: 2_100_000, month: 7, uses: 300 },
      ],
    },
  };

  /** Each builder's chart title, hint, series (one point a month) and y format. */
  const chartOf = (id, today, days) => {
    const ms = monthStarts(today, days);
    const month = (t) => new Date(t).getUTCMonth();
    const pts = (f) => ms.map((t, i) => ({ at: t, value: f(t, i) }));
    const m = MODELS;
    return {
      contracts: () => ({
        title: "Projected dollars by job type", fmt: k,
        series: m.contracts.types.map((c) => ({ id: c.id, label: c.name, points: pts((t) => Math.round((c.per * c.avg * season(month(t))) / 100)) })),
      }),
      hourly: () => ({
        title: "Work Mix", fmt: (v) => `${Math.round(v)} h`,
        series: m.hourly.services.map((s) => ({ id: s.id, label: s.name, points: pts((t) => Math.round((s.hours * season(month(t))) / 100)) })),
        rule: m.hourly.cap,
      }),
      licenses: () => ({
        title: "License Mix", fmt: k,
        series: m.licenses.products.map((p) => ({ id: p.id, label: p.name, points: pts((_, i) => Math.round(p.seats * (1 + 0.03 * i) * p.price)) })),
      }),
      divisions: () => ({
        title: "Revenue and expense by division", fmt: k,
        series: m.divisions.list.flatMap((d) => [
          { id: `${d.id}-rev`, label: `${d.name} revenue`, points: pts((t) => Math.round((d.rev * season(month(t))) / 100)) },
          { id: `${d.id}-exp`, label: `${d.name} expense`, points: pts(() => -d.exp) },
        ]),
      }),
      capex: () => ({
        title: "Spend", fmt: k,
        series: m.capex.assets.filter((a) => a.on).map((a) => ({ id: a.id, label: a.name, points: pts((_, i) => (i === a.month ? a.cost : 0)) })),
      }),
    }[id]();
  };

  /** The chart for a builder tab: SUI StackedTimelineChart on its own time axis. */
  // Each builder's dated changes: a click on its chart adds one (gap 4).
  const DAY_MS = 86_400_000;
  const dated = Object.fromEntries(["contracts", "hourly", "licenses", "divisions", "capex"].map((id) => [id, { list: [], sel: null }]));
  const dayLabel = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const pick = (id, at, rerender) => {
    const d = dated[id];
    const day = Math.round(+at / DAY_MS) * DAY_MS;
    const there = d.list.find((c) => c.at === day);
    if (there) d.sel = there.id;
    else {
      const c = { id: `${id}-${day}`, at: day };
      d.list = [...d.list, c].sort((a, b) => a.at - b.at);
      d.sel = c.id;
    }
    rerender();
  };

  /** The builder's change chips: SUI MutationToolbar over its dated changes. */
  const toolbar = (U, id, hint, rerender) => {
    const d = dated[id];
    return h`<${U.MutationToolbar} title="Changes"
      changes=${d.list.map((c) => ({ id: c.id, label: dayLabel(c.at), removable: true }))}
      selected=${d.sel} onSelect=${(cid) => { d.sel = cid; rerender(); }}
      onRemove=${(cid) => { d.list = d.list.filter((c) => c.id !== cid); if (d.sel === cid) d.sel = d.list[0]?.id ?? null; rerender(); }}
      emptyNote=${hint} />`;
  };

  const chart = (U, id, today, days, rerender) => {
    const d = dated[id];
    const c = chartOf(id, today, days);
    const values = c.series.flatMap((s) => s.points.map((p) => p.value));
    const sums = c.series[0] ? c.series[0].points.map((_, i) => c.series.reduce((n, s) => n + Math.max(0, s.points[i].value), 0)) : [0];
    const neg = c.series[0] ? c.series[0].points.map((_, i) => c.series.reduce((n, s) => n + Math.min(0, s.points[i].value), 0)) : [0];
    const hi = Math.max(1, ...sums, c.rule ?? 0, ...values) * 1.1;
    const lo = Math.min(0, ...neg) * 1.1;
    return {
      title: c.title,
      body: c.series.length
        ? h`<${U.StackedTimelineChart} series=${c.series} xDomain=${[new Date(today), new Date(today + (days - 1) * DAY)]}
            yDomain=${[lo, hi]} yTickFormat=${c.fmt} curve="smoothStep"
            mutations=${d.list.map((m) => ({ id: m.id, at: m.at, label: "Change", details: [dayLabel(m.at)] }))}
            selectedMutationId=${d.sel ?? undefined}
            onSelectMutation=${(mid) => { d.sel = mid; rerender(); }}
            onMoveMutation=${(mid, at) => { const day = Math.round(+at / DAY_MS) * DAY_MS; if (!d.list.some((m) => m.id !== mid && m.at === day)) { d.list = d.list.map((m) => (m.id === mid ? { ...m, at: day } : m)); rerender(); } }}
            onPick=${(at) => pick(id, at, rerender)}
            rule=${c.rule ? { value: c.rule, label: `Cap ${c.rule} h` } : undefined} />`
        : h`<${U.MutedEmptyState} title="No spend planned" message="Include an asset to see its spend here." />`,
    };
  };

  /** One card: a name, a number input, and a line under it. */
  const card = (U, name, input, foot) => h`<${U.CardSurface} key=${name}>
    <${U.TightStack}><${U.TextTitle}>${name}<//>${input}<${U.MutedBody}>${foot}<//><//>
  <//>`;
  const count = (U, name, label, value, step, set) => h`<${U.SmallThemedNumberInput} name=${name} label=${label}
    value=${() => value} step=${step} min=${0} onChange=${(v) => v !== undefined && set(v)} />`;

  const head = (U, title, hint, onAdd, addLabel) => h`<${U.SpreadRow}>
    <${U.TightStack}><${U.TextTitle}>${title}<//>${hint ? h`<${U.MutedBody}>${hint}<//>` : null}<//>
    ${onAdd ? h`<${U.SmallOutlinedButton} onClick=${onAdd}>${addLabel}<//>` : null}
  <//>`;

  /** The Changes panel for a builder tab. `rerender` redraws after a mock edit; `toast` says what is not built. */
  [...MODELS.hourly.services, ...MODELS.licenses.products].forEach((q) => { q.base = { ...q }; });

  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const NOW_MONTH = 0;
  const projOf = (c, t, m) => c.proj[`${t.id}:${m}`] ?? t.per * t.avg;
  const STRATEGIES = [
    { value: "even", label: "Even" },
    { value: "front", label: "Front-load" },
    { value: "season", label: "Seasonal" },
  ];
  const weightOf = (st, m) => (st === "front" ? 1.3 - m * 0.05 : st === "season" ? 1 + 0.25 * Math.sin(((m - 2) / 12) * 2 * Math.PI) : 1);
  const ROLE_HOURS = [{ id: "tech", name: "Field tech", per: { svc: 12, rep: 6, ins: 40 }, onHand: 480 }, { id: "disp", name: "Dispatcher", per: { svc: 2, rep: 1, ins: 4 }, onHand: 160 }];

  /** The Contracts builder's other sub-tabs, each from the SUI parts the app uses there. */
  const contractSub = (U, c, edit) => {
    if (c.sub === "projections") {
      const bar = (t, m) => {
        const projected = projOf(c, t, m);
        const confirmed = m <= NOW_MONTH + 2 ? Math.round(projected * (m <= NOW_MONTH ? 0.9 : 0.5)) : 0;
        return { period: m, projected, invoiced: m < NOW_MONTH ? confirmed : 0, confirmed, planned: 0,
          missing: Math.max(0, projected - confirmed), above: 0 };
      };
      return h`<${U.FillColumn}>
        <${U.TargetBarChart}
          series=${c.types.map((t) => ({ id: t.id, label: t.name, step: 10_000, bars: MON.map((_, m) => bar(t, m)) }))}
          periods=${MON.map((_, m) => m)} periodLabel=${(m) => MON[m]} now=${NOW_MONTH} valueFormat=${k}
          onProjectionChange=${(sid, m, v) => edit(() => { c.proj[`${sid}:${m}`] = Math.max(0, Math.round(v)); })()} />
      <//>`;
    }
    if (c.sub === "contracts") {
      return h`<${U.StripedTable} data=${c.list} rowId=${(r) => r.id}
        columns=${[
          { id: "client", header: "Client", accessor: "client" },
          { id: "type", header: "Type", accessor: "type" },
          { id: "start", header: "Starts", accessor: "start" },
          { id: "value", header: "Value", accessor: (r) => usd(r.value), align: "right" },
          { id: "status", header: "Status", accessor: "status" },
        ]} />`;
    }
    if (c.sub === "capacity") {
      const rows = MON.map((mon, m) => ({ id: mon, mon, ...Object.fromEntries(ROLE_HOURS.map((r) => {
        const need = c.types.reduce((sum, t) => sum + Math.round((projOf(c, t, m) / t.avg) * r.per[t.id]), 0);
        return [r.id, `${need} of ${r.onHand} h${need > r.onHand ? " — short" : ""}`];
      })) }));
      return h`<${U.StripedTable} data=${rows} rowId=${(r) => r.id}
        columns=${[{ id: "mon", header: "Month", accessor: "mon" }, ...ROLE_HOURS.map((r) => ({ id: r.id, header: `${r.name} hours`, accessor: r.id, align: "right" }))]} />`;
    }
    // strategies
    const [a, b] = c.strategy;
    const total = (st, m) => c.types.reduce((sum, t) => sum + projOf(c, t, m) * weightOf(st, m), 0);
    const signed = (v) => `${v < 0 ? "−" : "+"}${k(v)}`;
    const rows = MON.map((mon, m) => ({ id: mon, mon, a: k(total(a, m)), b: k(total(b, m)), d: signed(total(b, m) - total(a, m)) }));
    const name = (v) => STRATEGIES.find((x) => x.value === v).label;
    return h`<${U.TightStack}>
      <${U.ClusterRow}>
        <${U.MutedBody}>Compare<//>
        <${U.SegmentedControl} size="sm" options=${STRATEGIES} value=${a} onValueChange=${edit((v) => { c.strategy = [v, b]; })} />
      <//>
      <${U.ClusterRow}>
        <${U.MutedBody}>with<//>
        <${U.SegmentedControl} size="sm" options=${STRATEGIES} value=${b} onValueChange=${edit((v) => { c.strategy = [a, v]; })} />
      <//>
      <${U.StripedTable} data=${rows} rowId=${(r) => r.id}
        columns=${[
          { id: "mon", header: "Month", accessor: "mon" },
          { id: "a", header: name(a), accessor: "a", align: "right" },
          { id: "b", header: name(b), accessor: "b", align: "right" },
          { id: "d", header: "Difference", accessor: "d", align: "right" },
        ]} />
    <//>`;
  };

  const changes = (U, id, rerender, toast) => {
    const m = MODELS;
    const edit = (f) => (v) => { f(v); rerender(); };
    const notHere = (what) => () => toast(`${what} is not part of this prototype.`);
    if (id === "contracts") {
      const c = m.contracts;
      const subs = [
        { id: "projections", label: "Projections" },
        { id: "types", label: "Contract types" },
        { id: "contracts", label: "Contracts" },
        { id: "capacity", label: "Capacity" },
        { id: "strategies", label: "Strategies" },
      ];
      return h`<${U.FillColumn}>
        <${U.UnderlineTabs} tabs=${subs} activeTab=${c.sub} onTabChange=${edit((s) => { c.sub = s; })} />
        ${c.sub === "types"
          ? h`<${U.CardGrid}>${c.types.map((t) => card(U, t.name,
              count(U, `per-${t.id}`, "Contracts a month", t.per, 1, edit((v) => { t.per = v; })),
              `Average ${usd(t.avg)}, ${k(t.per * t.avg)} a month`))}<//>`
          : contractSub(U, c, edit)}
      <//>`;
    }
    if (id === "hourly") {
      const x = m.hourly;
      return h`<${U.FillColumn}>
        ${count(U, "cap", "Weekly hour cap", x.cap, 5, edit((v) => { x.cap = v; }))}
        <${U.PairedMutationSliders}
          axes=${[
            { label: "Hrs/wk", format: (v) => `${Math.round(v)}h`, snap: 1, domain: [0, 80] },
            { label: "$/hr", format: (v) => `$${Math.round(v)}`, snap: 5, domain: [40, 250] },
          ]}
          labels=${{ remove: "Drop", restore: "Reinstate", new: "new service" }}
          onAdd=${notHere("Adding a service")}
          entities=${x.services.map((sv) => ({ id: sv.id, label: sv.name, measures: [
            { prior: sv.base.hours, value: sv.hours, range: [0, 80] },
            { prior: sv.base.rate / 100, value: sv.rate / 100, range: [40, 250] },
          ] }))}
          summary=${(e) => { const sv = x.services.find((q) => q.id === e.id); return `${k((sv.hours * sv.rate * 52) / 12)} a month`; }}
          onChange=${(sid, i, v) => { const sv = x.services.find((q) => q.id === sid); if (i === 0) sv.hours = v; else sv.rate = Math.round(v * 100); rerender(); }} />
      <//>`;
    }
    if (id === "licenses") {
      const l = m.licenses;
      return h`<${U.FillColumn}>
        <${U.GroupedMutationSliders} fill=${true} onAdd=${notHere("Launching a product")}
          axes=${[
            { label: "Seats", format: (v) => `${Math.round(v)}`, snap: 1, domain: [0, 400] },
            { label: "$/mo a seat", format: (v) => `$${Math.round(v)}`, snap: 1, domain: [0, 60] },
          ]}
          entities=${l.products.map((p) => ({ id: p.id, label: p.name, measures: [
            { prior: p.base.seats, value: p.seats, range: [0, 400] },
            { prior: p.base.price / 100, value: p.price / 100, range: [0, 60] },
          ] }))}
          summary=${(e) => { const p = l.products.find((q) => q.id === e.id); return `${k(p.seats * p.price)} a month`; }}
          onChange=${(pid, i, v) => { const p = l.products.find((q) => q.id === pid); if (i === 0) p.seats = v; else p.price = Math.round(v * 100); rerender(); }} />
      <//>`;
    }
    if (id === "divisions") {
      return h`<${U.FillColumn}>
        ${head(U, "Divisions", "Click the chart, or Add segment, to start a segment.", notHere("Adding a segment"), "Add segment")}
        <${U.CardGrid}>${m.divisions.list.map((d) => {
          const net = d.rev - d.exp;
          return h`<${U.CardSurface} key=${d.id}>
            <${U.TightStack}>
              <${U.TextTitle}>${d.name}<//>
              <${U.MetricCard} label="Revenue a month" value=${k(d.rev)} />
              <${U.MetricCard} label="Expense a month" value=${k(d.exp)} />
              <${U.SignedChangeLine} value=${net}>${`${net >= 0 ? "+" : "−"}${k(net)} a month, ${Math.round((net / d.rev) * 100)}% margin`}<//>
            <//>
          <//>`;
        })}<//>
      <//>`;
    }
    // capex
    return h`<${U.FillColumn}>
      ${head(U, "Cost per use", "Add an asset to see what each use of it costs.", notHere("Adding an asset"), "Add asset")}
      <${U.CardGrid}>${m.capex.assets.map((a, i) => h`<${U.CardSurface} key=${a.id}>
        <${U.TightStack}>
          <${U.TextTitle}>${`${i + 1}. ${a.name}`}<//>
          <${U.Toggle} label="Include" checked=${a.on} onCheckedChange=${edit((on) => { a.on = on; })} />
          <${U.MetricCard} label="Cost" value=${usd(a.cost)} />
          <${U.MutedBody}>${`${usd(a.cost / a.uses)} a use over ${a.uses.toLocaleString("en-US")} uses`}<//>
        <//>
      <//>`)}<//>
    <//>`;
  };

  const HINTS = {
    contracts: "To change a contract type, click the chart to say which month.",
    hourly: "To change a service, click the Work Mix chart to say which week.",
    licenses: "To change a product, click the License Mix chart to say which month.",
    divisions: "To start a segment, click the chart to say which month.",
    capex: "To plan a purchase, click the Spend chart to say which month.",
  };
  window.Builders = { chart, changes, toolbar: (U, id, rerender) => toolbar(U, id, HINTS[id], rerender) };
})();
