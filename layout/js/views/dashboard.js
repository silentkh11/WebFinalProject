// View 5: charts that follow the active filter. Clicking a bar filters by it.
B2.views.dashboard = function (state) {
  const list = B2.filter(state);
  const num = n => n.toLocaleString('he-IL');

  // A horizontal bar chart in plain HTML. Rows with `href` are links that toggle a filter.
  const bars = (title, rows) => {
    const max = Math.max(1, ...rows.map(r => r.value));
    const row = r => {
      const tag = r.href ? 'a' : 'div';
      const dot = r.color ? `<span class="size-2.5 shrink-0 rounded-full" style="background:${r.color}"></span>` : '';
      return `<${tag} ${r.href ? `href="${r.href}"` : ''} title="${B2.esc(r.name)}: ${num(r.value)}" class="flex min-h-9 items-center gap-3 rounded-lg px-1 ${r.href ? 'hover:bg-sand-100 dark:hover:bg-brand-800' : ''}">
        <span class="flex w-36 shrink-0 items-center gap-2 text-sm sm:w-44">${dot}<bdi>${B2.esc(r.name)}</bdi></span>
        <span class="h-5 flex-1"><span class="block h-full rounded-e bg-brand-500 dark:bg-brand-300" style="width:${r.value / max * 100}%"></span></span>
        <strong class="w-9 text-end">${num(r.value)}</strong></${tag}>`;
    };
    return `<section class="card p-5"><h2 class="mb-3 text-xl font-bold">${title}</h2><div class="space-y-1">${rows.map(row).join('')}</div></section>`;
  };

  const byCluster = Object.entries(B2.clusters).map(([id, c]) => ({
    name: c.name, color: c.color, value: list.filter(e => e.clusters.includes(id)).length,
    href: B2.link('dashboard', { cluster: state.cluster === id ? '' : id })
  }));
  const byRound = B2.rounds.map(r => ({
    name: r, value: list.filter(e => e.round === r).length, href: B2.link('dashboard', { round: state.round === r ? '' : r })
  }));
  const tracks = list.flatMap(e => (e.programs || []).map(([name, value]) => ({ name: `${name} (${e.name.includes('אורן') ? 'אורן' : 'רימון'})`, value })));

  const tiles = [
    [list.length, 'גופים'], [list.filter(e => e.layer === 'startup').length, 'סטארטאפים'],
    [list.reduce((sum, e) => sum + (e.employees || 0), 0), 'עובדים'], [new Set(list.map(e => e.muni).filter(Boolean)).size, 'רשויות']
  ];

  const columns = Object.entries(B2.clusters).filter(([id]) => id !== 'cross');
  const cell = (zone, cluster) => {
    const n = list.filter(e => e.zone === zone && e.clusters.includes(cluster)).length;
    return `<td class="p-2">${n ? `<span class="inline-block min-w-9 rounded-lg px-2 py-1 font-bold" style="background:rgb(74 117 99 / ${0.15 + n * 0.1})">${n}</span>` : '<span class="muted">–</span>'}</td>`;
  };
  const table = `<section class="card overflow-x-auto p-5 xl:col-span-2"><h2 class="mb-3 text-xl font-bold">חברות לפי אזור תעשייה וקלאסטר</h2>
    <table class="w-full min-w-[640px] text-center">
      <thead><tr><th class="p-2 text-start">אזור</th>${columns.map(([, c]) => `<th class="p-2 text-sm"><bdi>${B2.esc(c.name)}</bdi></th>`).join('')}<th class="p-2 text-sm">שטח פנוי (דונם)</th></tr></thead>
      <tbody>${Object.entries(B2.zones).map(([id, z]) => `<tr class="border-t border-sand-200 dark:border-brand-700"><th class="p-2 text-start">${z.name}</th>${columns.map(([c]) => cell(id, c)).join('')}<td class="p-2">${z.free}</td></tr>`).join('')}</tbody>
    </table></section>`;

  const charts = `<div class="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">${tiles.map(([n, name]) =>
      `<div class="card p-4"><span class="block text-3xl font-extrabold">${num(n)}</span><span class="muted">${name}</span></div>`).join('')}</div>
    <div class="grid gap-4 xl:grid-cols-2">${bars('גופים לפי קלאסטר', byCluster)}${bars('סטארטאפים לפי שלב גיוס', byRound)}${table}
      ${tracks.length ? `<div class="xl:col-span-2">${bars('סטודנטים לפי מגמה ומוסד', tracks)}</div>` : ''}</div>
    <a href="${B2.link('map')}" class="btn btn-main mt-4 w-full">הצגת התוצאות במפה</a>`;

  return B2.ui.pageTitle('לוח נתונים', 'כל המספרים מתעדכנים לפי הסינון. לחיצה על עמודה מסננת לפיה.') +
    `<div class="grid items-start gap-6 lg:grid-cols-[280px_1fr]">${B2.renderFilters(state)}
      <div class="min-w-0">${B2.renderFilterBar(state)}${list.length ? charts : B2.ui.empty()}</div></div>`;
};
