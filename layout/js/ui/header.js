// Shown on every screen. The links keep the active filters, so moving between views never loses them.
B2.renderHeader = function () {
  const items = [['home', 'בית'], ['directory', 'מאגר הגופים'], ['map', 'מפה'], ['dashboard', 'לוח נתונים']];
  const current = B2.state.view === 'organization' ? 'directory' : B2.state.view;
  const dark = document.documentElement.classList.contains('dark');

  return `<div class="border-b border-sand-200 bg-white dark:border-brand-700 dark:bg-brand-900">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
      <a href="#/home" aria-label="אשכול בית הכרם, לדף הבית">
        <img src="assets/${dark ? 'cluster-logo-dark' : 'cluster-logo'}.png" alt="אשכול בית הכרם" width="101" height="56" class="h-14 w-auto"></a>
      <nav aria-label="ניווט ראשי" class="order-last flex w-full justify-between gap-1 md:order-none md:w-auto">
        ${items.map(([view, name]) => `<a href="${B2.link(view)}" ${current === view ? 'aria-current="page"' : ''}
          class="whitespace-nowrap rounded-xl px-2.5 py-2.5 font-semibold sm:px-4 ${current === view
            ? 'bg-brand-600 text-white dark:bg-brand-300 dark:text-brand-950'
            : 'hover:bg-sand-100 dark:hover:bg-brand-800'}">${name}</a>`).join('')}
      </nav>
      <button type="button" id="theme" data-action="theme" class="btn btn-line ms-auto">${dark ? 'מצב בהיר' : 'מצב כהה'}</button>
    </div></div>`;
};
