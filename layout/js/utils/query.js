// Pure functions over the data: no HTML and no page access here.
B2.byId = id => B2.entities.find(e => e.id === id);

B2.activeLayers = state => state.layers
  ? state.layers.split(',').filter(l => B2.layers[l])   // "none" = everything switched off
  : Object.keys(B2.layers);

// Does `text` contain this search word? A Hebrew word must match from the start of a word
// (after prefixes such as ה, ב, ל), so "מים" finds "המים" but not "מקומיים".
B2.hasWord = (text, word) => /^[א-ת]/.test(word)
  ? new RegExp('(^|[^א-ת])[והבלכמש]{0,2}' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(text)
  : text.includes(word);

// Everything the free-text search looks in: name, description, tags, clusters and place.
B2.searchText = e => [e.name, e.description, ...e.tags, ...e.clusters.map(c => B2.clusters[c].name), B2.munis[e.muni], e.zone && B2.zones[e.zone].name]
  .filter(Boolean).join(' ').toLowerCase();

// Returns the organisations that match every active filter.
// `skip` leaves one filter out, so each option can show how many results it would give.
B2.filter = function (state, skip = '') {
  const layers = B2.activeLayers(state);
  const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return B2.entities.filter(e =>
    layers.includes(e.layer) &&
    (skip === 'cluster' || !state.cluster || e.clusters.includes(state.cluster)) &&
    (skip === 'muni' || !state.muni || e.muni === state.muni) &&
    (skip === 'zone' || !state.zone || e.zone === state.zone) &&
    (skip === 'round' || !state.round || e.round === state.round) &&
    words.every(w => B2.hasWord(B2.searchText(e), w))
  );
};

B2.mainCluster = e => B2.clusters[e.clusters[0]] || B2.noCluster;
B2.placeName = e => e.zone ? 'א.ת. ' + B2.zones[e.zone].name : B2.munis[e.muni];
B2.similar = e => B2.entities.filter(o => o.id !== e.id && o.clusters.some(c => e.clusters.includes(c))).slice(0, 3);
