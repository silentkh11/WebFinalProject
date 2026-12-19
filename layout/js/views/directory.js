// View 2: the list of organisations with filters.
B2.views.directory = function (state) {
  const list = B2.filter(state);
  const results = `<a href="${B2.link('map')}" class="btn btn-main mb-4 w-full">הצגת התוצאות במפה</a>
    <div class="grid gap-4 md:grid-cols-2">${list.map(B2.ui.orgCard).join('')}</div>`;

  return B2.ui.pageTitle('מאגר הגופים', 'בחרו קלאסטר, רשות או שלב גיוס. המספר ליד כל אפשרות מראה כמה תוצאות היא תיתן.') +
    `<div class="grid items-start gap-6 lg:grid-cols-[280px_1fr]">${B2.renderFilters(state)}
      <div class="min-w-0">${B2.renderFilterBar(state)}${list.length ? results : B2.ui.empty()}</div></div>`;
};
