// The same panel serves the directory, the map and the dashboard, so it looks and works the same everywhere.
B2.renderFilters = function (state, { withLayers = false } = {}) {
  const count = (key, test) => B2.filter(state, key).filter(test).length;
  const active = B2.activeLayers(state);

  const select = (key, label, options) => `<label class="block"><span class="mb-1 block text-sm font-semibold">${label}</span>
    <select id="f-${key}" data-filter="${key}" class="field"><option value="">הכול</option>
    ${options.map(([value, name, n]) => `<option value="${value}" ${state[key] === value ? 'selected' : ''}>${B2.esc(name)} (${n})</option>`).join('')}</select></label>`;

  const clusterButton = ([id, c]) => {
    const on = state.cluster === id;
    return `<button type="button" id="c-${id}" data-cluster="${id}" aria-pressed="${on}"
      class="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-start ${on
        ? 'border-brand-600 bg-brand-100 font-bold dark:border-brand-300 dark:bg-brand-700'
        : 'border-sand-200 hover:bg-sand-100 dark:border-brand-700 dark:hover:bg-brand-800'}">
      <span class="size-3 shrink-0 rounded-full" style="background:${c.color}"></span><bdi class="flex-1">${B2.esc(c.name)}</bdi>
      <span class="muted text-sm">${count('cluster', e => e.clusters.includes(id))}</span></button>`;
  };

  const layerBox = ([id, l]) => `<label class="flex min-h-9 cursor-pointer items-center gap-2">
    <input id="l-${id}" type="checkbox" data-layer="${id}" ${active.includes(id) ? 'checked' : ''} class="size-5 accent-brand-600">
    <span class="muted">${B2.ui.symbol(l.shape, 'currentColor', 14)}</span>${l.name}</label>`;

  // On phones the panel is folded behind a button, so the results are visible first.
  return `<div><button type="button" id="filters-toggle" data-action="filters" aria-expanded="${Boolean(B2.filtersOpen)}" class="btn btn-line w-full lg:hidden">${B2.filtersOpen ? 'סגירת הסינון' : 'סינון'}</button>
  <section aria-label="סינון" class="card mt-3 flex-col gap-5 p-5 lg:mt-0 lg:flex ${B2.filtersOpen ? 'flex' : 'hidden'}">
    <label class="block"><span class="mb-1 block text-sm font-semibold">חיפוש</span>
      <input id="f-q" data-filter="q" type="search" value="${B2.esc(state.q)}" placeholder="שם, תחום או תגית" class="field"></label>
    <fieldset><legend class="mb-2 text-sm font-semibold">קלאסטר</legend>
      <div class="flex flex-wrap gap-2 lg:flex-col">${Object.entries(B2.clusters).map(clusterButton).join('')}</div></fieldset>
    ${withLayers ? `<fieldset><legend class="mb-2 text-sm font-semibold">שכבות במפה</legend>${Object.entries(B2.layers).map(layerBox).join('')}</fieldset>` : ''}
    <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
      ${select('muni', 'רשות', Object.entries(B2.munis).map(([id, name]) => [id, name, count('muni', e => e.muni === id)]))}
      ${select('zone', 'אזור תעשייה', Object.entries(B2.zones).map(([id, z]) => [id, z.name, count('zone', e => e.zone === id)]))}
      ${select('round', 'שלב גיוס', B2.rounds.map(r => [r, r, count('round', e => e.round === r)]))}
    </div>
  </section></div>`;
};

// Result counter + removable chips: the user always sees what is filtered and can undo it in one click.
B2.renderFilterBar = function (state) {
  const chips = [];
  if (state.cluster) chips.push(['cluster', B2.clusters[state.cluster].name]);
  if (state.muni) chips.push(['muni', B2.munis[state.muni]]);
  if (state.zone) chips.push(['zone', 'א.ת. ' + B2.zones[state.zone].name]);
  if (state.round) chips.push(['round', state.round]);
  if (state.q) chips.push(['q', '״' + state.q + '״']);
  if (state.layers) chips.push(['layers', B2.activeLayers(state).map(l => B2.layers[l].name).join(', ') || 'ללא שכבות']);
  const total = B2.filter(state).length;

  return `<div class="mb-4 flex flex-wrap items-center gap-2">
    <p class="me-2 text-lg font-bold" aria-live="polite">${total === 1 ? 'תוצאה אחת' : total + ' תוצאות'}</p>
    ${chips.map(([key, name]) => `<button type="button" data-remove="${key}" aria-label="הסרת הסינון ${B2.esc(name)}"
      class="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full bg-brand-100 px-3 text-sm font-semibold hover:bg-brand-200 dark:bg-brand-700 dark:hover:bg-brand-600"><bdi>${B2.esc(name)}</bdi><span aria-hidden="true">✕</span></button>`).join('')}
    ${chips.length ? '<button type="button" data-action="clear" class="min-h-9 cursor-pointer px-2 text-sm underline">ניקוי הכול</button>' : ''}
    <span class="ms-auto">${B2.ui.shareButton()}</span></div>`;
};
