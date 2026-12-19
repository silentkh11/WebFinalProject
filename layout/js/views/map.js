// View 3: the map with layers, the same filters, and an info card (a bottom sheet on phones).
B2.views.map = function (state) {
  const list = B2.filter(state);
  const e = list.find(o => o.id === state.focus);

  const card = e ? `<aside aria-label="כרטיס מידע" class="card fixed inset-x-0 bottom-0 z-30 max-h-[60vh] overflow-y-auto rounded-b-none p-5 shadow-2xl md:absolute md:inset-x-auto md:bottom-4 md:start-4 md:w-80 md:rounded-2xl">
      <div class="flex items-start justify-between gap-3"><h2 class="text-xl font-bold"><bdi>${B2.esc(e.name)}</bdi></h2>
        <button type="button" data-remove="focus" aria-label="סגירת הכרטיס" class="btn btn-line -mt-1 px-3">✕</button></div>
      <p class="muted text-sm">${B2.layers[e.layer].one} · ${B2.esc(B2.placeName(e))}${e.approx ? ' · מיקום משוער' : ''}</p>
      <p class="my-3">${B2.esc(e.description)}</p><div class="mb-4 flex flex-wrap gap-2">${B2.ui.clusterTags(e)}</div>
      <a href="${B2.link('organization', {}, e.id)}" class="btn btn-main w-full">לעמוד המלא</a></aside>` : '';

  const zoomButton = (id, step, label, sign) => `<button type="button" id="zoom-${id}" data-zoom="${step}" aria-label="${label}" class="btn btn-line w-11 px-0 text-xl">${sign}</button>`;

  return B2.ui.pageTitle('מפת האשכול', 'לחצו על סמל כדי לפתוח כרטיס, או על שטח של רשות כדי לסנן לפיה.') +
    `<div class="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
      ${B2.renderFilters(state, { withLayers: true })}
      <div class="min-w-0">${B2.renderFilterBar(state)}${list.length ? '' : `<div class="mb-4">${B2.ui.empty()}</div>`}
        <div class="card relative overflow-hidden"><div class="aspect-[1000/782]">${B2.map.render(state, list)}</div>
          <div class="absolute end-3 top-3 flex flex-col gap-2">${zoomButton('in', 1, 'הגדלה', '+')}${zoomButton('out', -1, 'הקטנה', '−')}${zoomButton('reset', 0, 'חזרה לכל האשכול', '⤢')}</div>
          ${card}</div>
        ${B2.map.legend()}</div></div>`;
};
