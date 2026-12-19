// Small shared pieces that return HTML strings. Every view is built from them.
B2.esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

B2.ui = {
  symbol(shape, color, size = 16) {
    const shapes = {
      circle: '<circle cx="10" cy="10" r="8"/>',
      square: '<rect x="3" y="3" width="14" height="14" rx="2"/>',
      diamond: '<path d="M10 1 19 10 10 19 1 10Z"/>',
      triangle: '<path d="M10 2 19 18H1Z"/>',
      hexagon: '<path d="M5.5 2h9L19 10l-4.5 8h-9L1 10Z"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="${color}" class="shrink-0" aria-hidden="true">${shapes[shape]}</svg>`;
  },

  clusterTag(id) {
    const c = B2.clusters[id] || B2.noCluster;
    return `<span class="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-2.5 py-1 text-sm dark:bg-brand-800">
      <span class="size-2.5 rounded-full" style="background:${c.color}"></span><bdi>${B2.esc(c.name)}</bdi></span>`;
  },

  clusterTags: e => (e.clusters.length ? e.clusters : ['']).map(B2.ui.clusterTag).join(' '),

  orgCard: e => `<a href="${B2.link('organization', {}, e.id)}" class="card flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div class="flex items-start gap-3">
        <span class="mt-1.5">${B2.ui.symbol(B2.layers[e.layer].shape, B2.mainCluster(e).color, 18)}</span>
        <div class="min-w-0"><h3 class="text-lg font-bold"><bdi>${B2.esc(e.name)}</bdi></h3>
          <p class="muted text-sm">${B2.layers[e.layer].one} · ${B2.esc(B2.placeName(e))}</p></div>
      </div>
      <p class="flex-1">${B2.esc(e.description)}</p>
      <div class="flex flex-wrap gap-2">${B2.ui.clusterTags(e)}</div>
    </a>`,

  pageTitle: (title, text) => `<div class="mb-6"><h1 class="text-3xl font-extrabold">${title}</h1><p class="muted mt-1">${text}</p></div>`,

  empty: () => `<div class="card p-10 text-center"><p class="text-xl font-bold">אין גוף שמתאים לכל הסינונים יחד</p>
    <p class="muted mt-1 mb-4">אפשר להסיר אחד מהם או להתחיל מחדש.</p>
    <button type="button" data-action="clear" class="btn btn-main">ניקוי הסינון</button></div>`,

  shareButton: () => `<button type="button" id="share" data-action="share" class="btn btn-line">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>
    שיתוף התצוגה</button>`,

  toast(message) {
    const box = document.getElementById('toast');
    box.innerHTML = `<div class="rounded-xl bg-brand-800 px-5 py-3 font-semibold text-white shadow-xl dark:bg-brand-100 dark:text-brand-950">${B2.esc(message)}</div>`;
    clearTimeout(B2.toastTimer);
    B2.toastTimer = setTimeout(() => { box.innerHTML = ''; }, 3500);
  }
};
