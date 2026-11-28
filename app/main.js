// FridayProof: every deal and a page for each, on hash routes. The deals are in
// data.js, so the site needs no network to show them; each deal links out to
// its store.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals } from './data.js';
import { applyFilters, deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');

function readFilters() {
  const get = (id) => {
    const el = document.getElementById(id);
    return el ? el.value : '';
  };
  return { q: get('q'), cat: get('cat'), store: get('store'), min: get('min'), verdict: get('verdict'), sort: get('sort') };
}

function updateCount() {
  const count = document.getElementById('count');
  const shown = document.querySelectorAll('.deals .card').length;
  if (count) count.textContent = shown === deals.length ? `Showing all ${deals.length} deals.` : `Showing ${shown} of ${deals.length} deals.`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | FridayProof`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'FridayProof — Real Black Friday deals, checked';
    app.innerHTML = list(deals);
    const shown = app.querySelector('.deals');
    const refresh = () => {
      const f = readFilters();
      shown.innerHTML = rows(deals, f);
      updateCount();
    };
    for (const id of ['q', 'cat', 'store', 'min', 'verdict', 'sort']) {
      const el = document.getElementById(id);
      if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', refresh);
    }
    updateCount();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
