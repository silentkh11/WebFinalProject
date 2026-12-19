// The map is drawn as SVG with plain JS: borders, zones, markers, grouping, zoom and drag.
B2.map = {
  // Which part of the map is visible, from the zoom and centre in the address.
  view(state) {
    const { width, height } = B2.shapes, zoom = Number(state.z);
    const w = width / zoom, h = height / zoom;
    const focus = B2.byId(state.focus);
    const cx = Number(state.x) || (focus ? focus.x : width / 2);
    const cy = Number(state.y) || (focus ? focus.y : height / 2);
    const keep = (center, size, max) => Math.min(max - size, Math.max(0, center - size / 2));
    return { x: keep(cx, w, width), y: keep(cy, h, height), w, h, zoom };
  },

  // Nearby points become one numbered circle until the user zooms in.
  group(list, scale, focusId) {
    const groups = [], distance = 34 * scale;
    for (const e of list) {
      const near = e.id !== focusId && groups.find(g => !g.alone && Math.hypot(g.x - e.x, g.y - e.y) < distance);
      if (near) near.items.push(e);
      else groups.push({ x: e.x, y: e.y, items: [e], alone: e.id === focusId });
    }
    return groups;
  },

  marker(e, scale, selected) {
    const layer = B2.layers[e.layer];
    const shapes = {
      circle: '<circle r="11"/>',
      square: '<rect x="-10" y="-10" width="20" height="20" rx="3"/>',
      diamond: '<path d="M0-14 14 0 0 14-14 0Z"/>',
      triangle: '<path d="M0-13 13 10H-13Z"/>',
      hexagon: '<path d="M-7-12H7L14 0 7 12H-7L-14 0Z"/>'
    };
    return `<g id="m-${e.id}" data-marker="${e.id}" tabindex="0" role="button" aria-label="${B2.esc(e.name)}, ${layer.one}" class="cursor-pointer"
      transform="translate(${e.x} ${e.y}) scale(${scale})"><title>${B2.esc(e.name)}</title><circle r="20" fill="transparent"/>
      ${selected ? '<circle r="21" fill="none" stroke="#c89337" stroke-width="5"/>' : ''}
      ${e.approx ? '<circle r="17" fill="none" stroke="#55625b" stroke-width="2" stroke-dasharray="4 3"/>' : ''}
      <g fill="${B2.mainCluster(e).color}" stroke="#fff" stroke-width="2.5">${shapes[layer.shape]}</g></g>`;
  },

  groupCircle(g, scale) {
    return `<g id="g-${g.items[0].id}" data-group="${g.x},${g.y}" tabindex="0" role="button" aria-label="${g.items.length} גופים קרובים, לחיצה מקרבת"
      class="cursor-pointer" transform="translate(${g.x} ${g.y}) scale(${scale})">
      <circle r="22" fill="#3e6050" fill-opacity=".25"/><circle r="16" fill="#3e6050" stroke="#fff" stroke-width="2"/>
      <text text-anchor="middle" y="5" font-size="15" font-weight="700" fill="#fff">${g.items.length}</text></g>`;
  },

  render(state, list, { small = false } = {}) {
    const v = this.view(state), grow = small || innerWidth < 640 ? 1.8 : 1, s = grow / v.zoom;   // a small map needs larger text and symbols
    const munis = Object.entries(B2.shapes.munis).map(([id, m]) => `<path d="${m.d}" data-muni="${id}" vector-effect="non-scaling-stroke" stroke-width="1.5"
      class="stroke-brand-500 ${state.muni === id ? 'fill-brand-200 dark:fill-brand-600' : 'fill-brand-50 dark:fill-brand-800'}"><title>${B2.munis[id]}</title></path>`).join('');
    const zones = Object.entries(B2.shapes.zones).map(([id, z]) => `<path d="${z.d}" fill="#c89337" fill-opacity=".35" stroke="#874a13" stroke-width="1"
      vector-effect="non-scaling-stroke" class="pointer-events-none"/>`).join('');

    const label = (x, y, name) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${16 * s}" font-weight="600" paint-order="stroke" stroke-width="${4 * s}"
      class="pointer-events-none fill-ink stroke-brand-50 dark:fill-brand-50 dark:stroke-brand-800">${name}</text>`;
    const labels = Object.entries(B2.shapes.munis).map(([id, m]) => label(m.cx, m.cy, B2.munis[id])).join('') +
      ['barlev', 'tefen'].map(id => label(B2.shapes.zones[id].cx, B2.shapes.zones[id].cy + 52 * s, 'א.ת. ' + B2.zones[id].name)).join('');

    const points = this.group(list, s, state.focus).map(g => g.items.length === 1
      ? this.marker(g.items[0], s, g.items[0].id === state.focus)
      : this.groupCircle(g, s)).join('');

    return `<svg ${small ? 'role="img"' : 'id="map-svg" role="group"'} viewBox="${v.x} ${v.y} ${v.w} ${v.h}" aria-label="מפת האשכול"
      class="block w-full select-none ${small ? 'pointer-events-none' : 'h-full cursor-grab touch-pan-y'}">${munis}${zones}${labels}${points}</svg>`;
  },

  // Drag moves the map; the new centre is written to the address when the drag ends.
  mount() {
    const svg = document.getElementById('map-svg');
    if (!svg) return;
    let start = null;
    svg.addEventListener('pointerdown', ev => { start = { px: ev.clientX, py: ev.clientY, moved: false, ...this.view(B2.state) }; });
    svg.addEventListener('pointermove', ev => {
      if (!start || start.zoom === 1) return;
      if (!start.moved && Math.hypot(ev.clientX - start.px, ev.clientY - start.py) < 6) return;
      if (!start.moved) { start.moved = true; svg.setPointerCapture(ev.pointerId); }
      const scale = start.w / svg.getBoundingClientRect().width;
      start.nx = Math.min(B2.shapes.width - start.w, Math.max(0, start.x - (ev.clientX - start.px) * scale));
      start.ny = Math.min(B2.shapes.height - start.h, Math.max(0, start.y - (ev.clientY - start.py) * scale));
      svg.setAttribute('viewBox', `${start.nx} ${start.ny} ${start.w} ${start.h}`);
    });
    svg.addEventListener('pointerup', () => {
      if (start && start.moved) B2.go({ x: String(Math.round(start.nx + start.w / 2)), y: String(Math.round(start.ny + start.h / 2)) });
      start = null;
    });
    svg.addEventListener('pointercancel', () => { start = null; });
  },

  legend: () => `<div class="card mt-4 grid gap-x-6 gap-y-3 p-4 text-sm sm:grid-cols-2">
    <div><p class="mb-1 font-bold">צורה = סוג הגוף</p><div class="flex flex-wrap gap-x-4 gap-y-1">${Object.values(B2.layers).map(l =>
      `<span class="inline-flex items-center gap-1.5">${B2.ui.symbol(l.shape, 'currentColor', 13)}${l.name}</span>`).join('')}</div></div>
    <div><p class="mb-1 font-bold">צבע = קלאסטר</p><div class="flex flex-wrap gap-x-4 gap-y-1">${[...Object.values(B2.clusters), B2.noCluster].map(c =>
      `<span class="inline-flex items-center gap-1.5"><span class="size-3 rounded-full" style="background:${c.color}"></span><bdi>${B2.esc(c.name)}</bdi></span>`).join('')}</div></div>
    <p class="muted sm:col-span-2">טבעת מקווקוות סביב סמל = מיקום משוער. עיגול עם מספר = כמה גופים קרובים, ולחיצה עליו מקרבת.</p></div>`
};
