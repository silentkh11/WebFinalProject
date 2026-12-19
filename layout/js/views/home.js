// View 1: the portal. Answers first, map second (what the client asked for).
B2.views.home = function () {
  const clean = B2.defaults;
  const count = filters => B2.filter({ ...clean, ...filters }).length;
  const open = filters => B2.link('directory', { ...clean, ...filters });

  const questions = [
    ['אילו חברות Industry 4.0 יש בא.ת. כרמיאל?', { cluster: 'industry40', zone: 'karmiel' }],
    ['איזו תשתית מתאימה לסטארטאפ בתחום הבריאות?', { cluster: 'lifescience', layers: 'infrastructure' }],
    ['אילו סטארטאפים נמצאים בשלב Seed?', { round: 'Seed' }],
    ['מה פועל בתחום האקלים בכל האשכול?', { cluster: 'climate' }]
  ];
  const stats = [
    ['גופים במאגר', {}], ['סטארטאפים', { layers: 'startup' }],
    ['חברות ותעשייה', { layers: 'zoneCompany,mnc' }], ['תשתיות צמיחה', { layers: 'infrastructure' }]
  ];
  const picks = ['novagal', 'twinforge', 'harvest-lab'].map(B2.byId);

  return `<section class="rounded-3xl bg-brand-700 px-6 py-10 text-white md:px-12 md:py-14">
      <h1 class="max-w-4xl text-balance text-3xl font-extrabold md:text-5xl">כל הכלכלה של בית הכרם במקום אחד</h1>
      <p class="mt-3 max-w-2xl text-lg text-brand-100">חברות, סטארטאפים, חממות ומוסדות אקדמיה ב-11 רשויות. חפשו, סננו ושלחו קישור.</p>
      <form data-search class="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
        <label class="sr-only" for="home-q">חיפוש לפי שם, תחום או תגית</label>
        <input id="home-q" name="q" type="search" placeholder="למשל: מים, AI, שמן זית" class="min-h-12 flex-1 rounded-xl bg-white px-4 text-ink">
        <button class="btn bg-[#eecd1e] text-ink hover:bg-[#f5da4d]">חיפוש</button></form>
    </section>

    <section class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4" aria-label="האשכול במספרים">
      ${stats.map(([name, f]) => `<a href="${open(f)}" class="card p-5 hover:shadow-lg">
        <span class="block text-4xl font-extrabold text-brand-600 dark:text-brand-300">${count(f)}</span><span class="muted">${name}</span></a>`).join('')}
    </section>

    <section class="mt-10"><h2 class="mb-4 text-2xl font-bold">שאלות נפוצות</h2>
      <div class="grid gap-3 md:grid-cols-2">${questions.map(([text, f]) => `<a href="${open(f)}" class="card flex items-center justify-between gap-4 p-5 font-semibold hover:shadow-lg">
        <span>${text}</span><span class="whitespace-nowrap rounded-full bg-brand-100 px-3 py-1 text-sm dark:bg-brand-700">${count(f) === 1 ? 'תוצאה אחת' : count(f) + ' תוצאות'}</span></a>`).join('')}</div></section>

    <section class="mt-10"><h2 class="mb-4 text-2xl font-bold">לפי קלאסטר</h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">${Object.entries(B2.clusters).map(([id, c]) => `<a href="${open({ cluster: id })}" class="card flex items-center gap-3 p-4 hover:shadow-lg">
        <span class="size-4 rounded-full" style="background:${c.color}"></span><bdi class="flex-1 font-semibold">${B2.esc(c.name)}</bdi><span class="muted">${count({ cluster: id })}</span></a>`).join('')}
        <a href="${B2.link('map', clean)}" class="btn btn-main min-h-14">פתיחת המפה</a></div></section>

    <section class="mt-10"><h2 class="mb-4 text-2xl font-bold">הכירו את האקוסיסטם</h2>
      <div class="grid gap-4 md:grid-cols-3">${picks.map(B2.ui.orgCard).join('')}</div></section>`;
};
