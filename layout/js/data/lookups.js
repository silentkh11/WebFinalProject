// Fixed lists used by every view: names, colours and map symbols.
B2.clusters = {
  agrifood:    { name: 'AgriFood',              color: '#7fa86f' },
  defense:     { name: 'Defense & Cyber',       color: '#2f6f6d' },
  climate:     { name: 'Desert & Climate',      color: '#c89337' },
  hightech:    { name: 'High-Tech',             color: '#e47941' },
  industry40:  { name: 'Industry 4.0',          color: '#874a13' },
  lifescience: { name: 'Life Science & Health', color: '#4fb0a7' },
  cross:       { name: 'חוצה קלאסטרים',         color: '#a89d67' }
};
B2.noCluster = { name: 'ללא קלאסטר', color: '#8a948f' };

// Each layer has its own shape, so the map never depends on colour alone.
B2.layers = {
  startup:        { name: 'סטארטאפים והייטק',    one: 'סטארטאפ',           shape: 'circle' },
  zoneCompany:    { name: 'חברות באזורי תעשייה', one: 'חברה באזור תעשייה', shape: 'square' },
  mnc:            { name: 'חברות בינלאומיות',    one: 'חברה בינלאומית',    shape: 'diamond' },
  infrastructure: { name: 'תשתיות צמיחה',        one: 'תשתית צמיחה',       shape: 'triangle' },
  academia:       { name: 'מוסדות אקדמיה',       one: 'מוסד אקדמי',        shape: 'hexagon' }
};

B2.munis = {
  karmiel: 'כרמיאל', majd: 'מג׳ד אל-כרום', misgav: 'משגב', nahf: 'נחף', deir: 'דייר אל-אסד', rame: 'ראמה',
  bina: 'בענה', sajur: 'סאג׳ור', sakhnin: 'סח׳נין', shaab: 'שעב', beitjann: 'בית ג׳ן'
};

// The free areas (in dunams) are invented demo values.
B2.zones = {
  karmiel: { name: 'כרמיאל', free: 140 },
  barlev:  { name: 'בר-לב',  free: 310 },
  misgav:  { name: 'משגב',   free: 95 },
  tefen:   { name: 'תפן',    free: 60 }
};

B2.rounds = ['Pre-Seed', 'Seed', 'Round A', 'Round B'];
