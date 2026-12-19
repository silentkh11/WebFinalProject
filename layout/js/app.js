// Router + events. Every control only changes the address, and one render follows each change.
(function () {
  const main = document.getElementById('main');
  const titles = { home: 'דף הבית', directory: 'מאגר הגופים', map: 'מפה', organization: 'עמוד גוף', dashboard: 'לוח נתונים' };
  let lastPage = '', pressed = null;

  function render() {
    // Remember where the user was, so a re-render never steals the focus while typing.
    const active = document.activeElement;
    const focusId = active && active.id, caret = active && active.type === 'search' ? active.selectionStart : null;

    B2.state = B2.readUrl();
    const { view, id } = B2.state;
    document.getElementById('header').innerHTML = B2.renderHeader();
    main.innerHTML = B2.views[view](B2.state);
    document.getElementById('footer').innerHTML = B2.renderFooter();
    document.title = titles[view] + ' | אשכול בית הכרם הגלילי';
    B2.map.mount();

    const page = view + '/' + id, again = focusId && document.getElementById(focusId);
    if (lastPage && page !== lastPage) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
    else if (again) {
      again.focus({ preventScroll: true });
      if (caret !== null) again.setSelectionRange(caret, caret);
    }
    lastPage = page;
  }

  const clear = () => B2.go({ cluster: '', muni: '', zone: '', round: '', q: '', layers: '', focus: '' });

  // For browsers that block the clipboard API: copy through a temporary text box.
  function copyOldWay(text) {
    const box = document.createElement('textarea');
    box.value = text;
    document.body.append(box);
    box.select();
    const ok = document.execCommand('copy');
    box.remove();
    return ok;
  }

  async function share() {
    const copied = await navigator.clipboard.writeText(location.href).then(() => true, () => copyOldWay(location.href));
    B2.ui.toast(copied ? 'הקישור הועתק. מי שיפתח אותו יראה בדיוק את התצוגה הזו.' : 'ההעתקה נחסמה. אפשר להעתיק את הקישור משורת הכתובת.');
  }

  function toggleTheme() {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    render();
  }

  function toggleFilters() { B2.filtersOpen = !B2.filtersOpen; render(); }

  function zoom(step) {
    if (!step) return B2.go({ z: '1', x: '', y: '' });
    const v = B2.map.view(B2.state);
    B2.go({ z: String(Math.min(6, Math.max(1, v.zoom + step))), x: String(Math.round(v.x + v.w / 2)), y: String(Math.round(v.y + v.h / 2)) });
  }

  // What each data-* attribute does when it is clicked (or activated with the keyboard).
  const actions = {
    action: name => ({ clear, share, theme: toggleTheme, filters: toggleFilters })[name](),
    cluster: id => B2.go({ cluster: B2.state.cluster === id ? '' : id }),
    remove: key => B2.go({ [key]: '' }),
    zoom: step => zoom(Number(step)),
    marker: id => B2.go({ focus: id }),
    group: point => { const [x, y] = point.split(','); B2.go({ x, y, z: String(Math.min(6, Number(B2.state.z) + 1)) }); },
    muni: id => B2.go({ muni: B2.state.muni === id ? '' : id })
  };
  function activate(target) {
    for (const name in actions) {
      const el = target.closest(`[data-${name}]`);
      if (el) return actions[name](el.dataset[name]);
    }
  }

  document.addEventListener('pointerdown', ev => { pressed = ev; });
  document.addEventListener('click', ev => {
    if (ev.target.closest('#skip')) { ev.preventDefault(); main.focus(); return; }
    const dragged = pressed && ev.detail && Math.hypot(ev.clientX - pressed.clientX, ev.clientY - pressed.clientY) > 6;
    if (dragged && ev.target.closest('#map-svg')) return;   // the end of a drag is not a click
    activate(ev.target);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && B2.state.focus) B2.go({ focus: '' });
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-marker],[data-group]')) { ev.preventDefault(); activate(ev.target); }
  });

  document.addEventListener('change', ev => {
    const { filter, layer } = ev.target.dataset;
    if (filter && filter !== 'q') B2.go({ [filter]: ev.target.value });
    if (layer) {
      const on = new Set(B2.activeLayers(B2.state));
      if (ev.target.checked) on.add(layer); else on.delete(layer);
      const all = on.size === Object.keys(B2.layers).length;
      B2.go({ layers: all ? '' : [...on].join(',') || 'none' });
    }
  });
  document.addEventListener('input', ev => {
    if (ev.target.dataset.filter !== 'q') return;
    B2.state.q = ev.target.value;
    history.replaceState(null, '', B2.link(B2.state.view));   // typing should not fill the Back history
    render();
  });
  document.addEventListener('submit', ev => {
    if (!ev.target.matches('[data-search]')) return;
    ev.preventDefault();
    location.hash = B2.link('directory', { ...B2.defaults, q: ev.target.q.value.trim() });
  });

  if (localStorage.getItem('theme') === 'dark') document.documentElement.classList.add('dark');
  window.addEventListener('hashchange', render);
  render();
})();
