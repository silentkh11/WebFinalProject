// The address after # is the single source of truth: view + filters + map position.
// That is what makes every view shareable with a plain link.
B2.defaults = { cluster: '', muni: '', zone: '', round: '', q: '', layers: '', focus: '', z: '1', x: '', y: '' };

B2.readUrl = function () {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const [view, id] = path.split('/');
  const params = new URLSearchParams(query || '');
  const state = { view: B2.views[view] ? view : 'home', id: id || '' };
  for (const key in B2.defaults) state[key] = params.get(key) || B2.defaults[key];

  // A broken value in a shared link is ignored, and the rest of the link still works.
  if (!B2.clusters[state.cluster]) state.cluster = '';
  if (!B2.munis[state.muni]) state.muni = '';
  if (!B2.zones[state.zone]) state.zone = '';
  if (!B2.rounds.includes(state.round)) state.round = '';
  if (!B2.entities.some(e => e.id === state.focus)) state.focus = '';
  state.z = String(Math.min(6, Math.max(1, Number(state.z) || 1)));
  for (const axis of ['x', 'y']) if (!Number.isFinite(Number(state[axis]))) state[axis] = '';
  return state;
};

// Builds a link to a view. Filters travel between views unless `changes` overrides them.
B2.link = function (view, changes = {}, id = '') {
  const next = { ...B2.state, ...changes };
  const params = new URLSearchParams();
  for (const key in B2.defaults) {
    const mapOnly = ['focus', 'z', 'x', 'y'].includes(key);
    if (mapOnly && view !== 'map') continue;
    if (next[key] && next[key] !== B2.defaults[key]) params.set(key, next[key]);
  }
  const query = params.toString();
  return '#/' + view + (id ? '/' + id : '') + (query ? '?' + query : '');
};

B2.go = changes => { location.hash = B2.link(B2.state.view, changes, B2.state.id); };
