// Bargain Beacon router + filters. Hash routes:
//
//   #/                     the deal list (filters live in the query string)
//   #/?q=tv&category=TVs   the list, pre-filtered (used by screenshots)
//   #/deal/<id>            one deal's page
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { DEALS, CATEGORIES, STORES } from './data.js';
import { percentOff, saved } from './format.js';
import { listPage, detailPage, missingPage } from './views.js';

const app = document.getElementById('app');
const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

function readState() {
  const raw = location.hash.startsWith('#/?') ? location.hash.slice(3) : '';
  const params = new URLSearchParams(raw);
  return {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    store: params.get('store') ?? '',
    minOff: Number(params.get('minoff') ?? 0) || 0,
    verdict: params.get('verdict') ?? '',
    sort: params.get('sort') ?? 'discount',
    categories: CATEGORIES,
    stores: STORES,
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let out = DEALS.filter((d) => {
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== '' && d.category !== state.category) return false;
    if (state.store !== '' && d.store !== state.store) return false;
    if (state.verdict !== '' && d.verdict !== state.verdict) return false;
    if (percentOff(d) < state.minOff) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    savings: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a),
  };
  out = [...out].sort(by[state.sort] ?? by.discount);
  return out;
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q !== '') params.set('q', state.q);
  if (state.category !== '') params.set('category', state.category);
  if (state.store !== '') params.set('store', state.store);
  if (state.minOff !== 0) params.set('minoff', String(state.minOff));
  if (state.verdict !== '') params.set('verdict', state.verdict);
  if (state.sort !== 'discount') params.set('sort', state.sort);
  const query = params.toString();
  history.replaceState(null, '', query === '' ? '#/' : `#/?${query}`);
}

function wireFilters(state) {
  const pick = (id) => app.querySelector(id);
  const sync = () => {
    state.q = pick('#q').value;
    state.category = pick('#f-category').value;
    state.store = pick('#f-store').value;
    state.minOff = Number(pick('#f-minoff').value) || 0;
    state.verdict = pick('#f-verdict').value;
    state.sort = pick('#f-sort').value;
    writeHash(state);
    renderList(state, false);
  };
  for (const id of ['#q', '#f-category', '#f-store', '#f-minoff', '#f-verdict', '#f-sort']) {
    const el = pick(id);
    if (el) el.addEventListener(id === '#q' ? 'input' : 'change', sync);
  }
}

function renderList(state, wire = true) {
  const shown = applyFilters(state);
  app.innerHTML = listPage(shown, state);
  if (wire) wireFilters(state);
  document.title = 'Bargain Beacon — Black Friday deals, checked today';
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Bargain Beacon`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    renderList(readState());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
