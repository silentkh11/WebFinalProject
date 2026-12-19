// View 4: everything known about one organisation.
B2.views.organization = function (state) {
  const e = B2.byId(state.id);
  if (!e) return `<div class="card p-10 text-center"><p class="text-xl font-bold">הגוף לא נמצא</p>
    <a href="${B2.link('directory')}" class="btn btn-main mt-4">חזרה למאגר</a></div>`;

  // Only facts that exist are shown, so there are no empty rows.
  const facts = [
    ['סוג', e.infraType || B2.layers[e.layer].one], ['מיקום', B2.placeName(e) + (e.approx ? ' (משוער)' : '')],
    ['שנת הקמה', e.founded], ['עובדים בישראל', e.employees], ['שלב גיוס', e.round], ['שותפים', e.partners], ['עודכן לאחרונה', e.updated]
  ].filter(([, value]) => value);

  const cards = (title, items) => items.length ? `<section class="mt-8"><h2 class="mb-4 text-2xl font-bold">${title}</h2>
    <div class="grid gap-4 md:grid-cols-3">${items.map(B2.ui.orgCard).join('')}</div></section>` : '';

  const programs = e.programs ? `<h2 class="mt-6 mb-2 text-xl font-bold">סטודנטים לפי מגמה</h2><ul>${e.programs.map(([name, n]) =>
    `<li class="flex justify-between border-b border-sand-200 py-2 dark:border-brand-700"><span>${B2.esc(name)}</span><strong>${n}</strong></li>`).join('')}</ul>` : '';

  return `<nav aria-label="מיקום באתר" class="muted mb-4 text-sm"><a class="underline" href="${B2.link('directory')}">מאגר הגופים</a> / <bdi>${B2.esc(e.name)}</bdi></nav>
    <div class="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <article class="card p-6 md:p-8">
        <div class="flex items-center gap-3">${B2.ui.symbol(B2.layers[e.layer].shape, B2.mainCluster(e).color, 28)}
          <h1 class="text-3xl font-extrabold"><bdi>${B2.esc(e.name)}</bdi></h1></div>
        <p class="my-4 text-lg">${B2.esc(e.description)}</p>
        <div class="flex flex-wrap gap-2">${B2.ui.clusterTags(e)}</div>
        <dl class="mt-6 grid gap-x-6 gap-y-4 border-t border-sand-200 pt-6 sm:grid-cols-2 dark:border-brand-700">${facts.map(([name, value]) =>
          `<div><dt class="muted text-sm">${name}</dt><dd class="text-lg font-semibold"><bdi>${B2.esc(value)}</bdi></dd></div>`).join('')}</dl>
        ${programs}
        <p class="muted mt-6 text-sm">תגיות: ${e.tags.map(t => `<a class="underline" href="${B2.link('directory', { ...B2.defaults, q: t })}">${B2.esc(t)}</a>`).join(', ')}</p>
        <div class="mt-6 flex flex-wrap gap-3"><a href="${B2.link('map', { ...B2.defaults, focus: e.id, z: '3' })}" class="btn btn-main">הצגה במפה</a>${B2.ui.shareButton()}</div>
      </article>
      <aside class="card overflow-hidden" aria-label="מיקום במפה">${B2.map.render({ ...B2.defaults, focus: e.id, z: '2' }, [e], { small: true })}
        <p class="muted p-4 text-sm">${B2.esc(B2.placeName(e))}${e.approx ? ' · מיקום משוער' : ''}</p></aside></div>
    ${cards('חברות שצמחו מכאן', (e.grew || []).map(B2.byId))}
    ${cards('גופים דומים', B2.similar(e))}`;
};
