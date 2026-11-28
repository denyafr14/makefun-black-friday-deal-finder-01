// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.
// Verdicts: a deal is a NEW LOW when a source called it a lowest / all-time-low
// price; otherwise STRONG when it is 30%+ off or saves $150+, MODEST at 20%+,
// and ROUTINE below that. The rule is shown on the page so a shopper can see
// exactly how each badge was earned — including the routine ones.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saving = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function verdict(d) {
  if (d.low) return { key: 'newlow', label: 'Real deal · New low' };
  if (percentOff(d) >= 30 || saving(d) >= 150) return { key: 'strong', label: 'Real deal · Strong price' };
  if (percentOff(d) >= 20) return { key: 'modest', label: 'Modest cut' };
  return { key: 'routine', label: 'Routine sale' };
}

export function applyFilters(deals, f) {
  const q = (f.q || '').trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
    if (f.cat && d.category !== f.cat) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.min && percentOff(d) < Number(f.min)) return false;
    if (f.verdict === 'real' && verdict(d).key !== 'newlow' && verdict(d).key !== 'strong') return false;
    return true;
  });
  const sort = f.sort || 'pct';
  shown = [...shown].sort((a, b) => {
    if (sort === 'saving') return saving(b) - saving(a);
    if (sort === 'price') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    return percentOff(b) - percentOff(a) || saving(b) - saving(a);
  });
  return shown;
}

function card(d) {
  const v = verdict(d);
  return `<li class="card">
  <a class="card-link" href="#/deal/${encodeURIComponent(d.id)}">
    <span class="badge badge-${v.key}">${escape(v.label)}</span>
    <span class="card-title">${escape(d.title)}</span>
    <span class="card-meta">${escape(d.store)} · ${escape(d.category)}</span>
    <span class="card-price">${usd(d.price)} <s>${usd(d.was)}</s> <b>−${percentOff(d)}%</b></span>
    <span class="card-save">You save ${usd(saving(d))}</span>
    <span class="card-note">${escape(d.note)}</span>
  </a>
</li>`;
}

export function rows(deals, f) {
  const shown = applyFilters(deals, f);
  if (shown.length === 0) return '<li class="empty">No deal matches those filters. Clear one and try again.</li>';
  return shown.map(card).join('');
}

function options(values, current, allLabel) {
  return `<option value="">${escape(allLabel)}</option>` + values.map((v) => `<option value="${escape(v)}"${v === current ? ' selected' : ''}>${escape(v)}</option>`).join('');
}

export function list(deals, f = {}) {
  const cats = [...new Set(deals.map((d) => d.category))];
  const stores = [...new Set(deals.map((d) => d.store))];
  const totalSave = deals.reduce((s, d) => s + saving(d), 0);
  const realCount = deals.filter((d) => verdict(d).key === 'newlow' || verdict(d).key === 'strong').length;
  const newLowCount = deals.filter((d) => d.low).length;
  const medianPct = [...deals].map(percentOff).sort((a, b) => a - b)[Math.floor(deals.length / 2)];
  return `<section class="hero">
  <p class="kicker">Black Friday 2026 · Prices checked ${day(deals[0].checked)}</p>
  <h1>FridayProof</h1>
  <p class="lede">Real Black Friday deals, checked by hand — and an honest verdict on each one. A big red percentage is not a deal. A new low is.</p>
  <ul class="stats">
    <li><b>${deals.length}</b> deals checked</li>
    <li><b>${newLowCount}</b> new lows</li>
    <li><b>${realCount}</b> real deals</li>
    <li><b>${medianPct}%</b> median cut</li>
    <li><b>${usd(totalSave)}</b> total savings</li>
  </ul>
</section>
<section class="filters" aria-label="Find a deal">
  <label>Search <input type="search" id="q" value="${escape(f.q || '')}" placeholder="AirPods, TV, Dyson…"></label>
  <label>Category <select id="cat">${options(cats, f.cat, 'All categories')}</select></label>
  <label>Store <select id="store">${options(stores, f.store, 'All stores')}</select></label>
  <label>Discount <select id="min">
    <option value="">Any discount</option>
    <option value="20"${f.min === '20' ? ' selected' : ''}>20% off or more</option>
    <option value="30"${f.min === '30' ? ' selected' : ''}>30% off or more</option>
    <option value="40"${f.min === '40' ? ' selected' : ''}>40% off or more</option>
    <option value="50"${f.min === '50' ? ' selected' : ''}>50% off or more</option>
  </select></label>
  <label>Show <select id="verdict">
    <option value="">Every deal</option>
    <option value="real"${f.verdict === 'real' ? ' selected' : ''}>Real deals only</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="pct"${f.sort === 'pct' || !f.sort ? ' selected' : ''}>Biggest % off</option>
    <option value="saving"${f.sort === 'saving' ? ' selected' : ''}>Biggest $ saving</option>
    <option value="price"${f.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="price-desc"${f.sort === 'price-desc' ? ' selected' : ''}>Highest price</option>
  </select></label>
</section>
<p class="count" id="count"></p>
<ul class="deals">${rows(deals, f)}</ul>
<section class="method">
  <h2>How the verdict works</h2>
  <p><span class="badge badge-newlow">Real deal · New low</span> a source called it the lowest price yet. <span class="badge badge-strong">Real deal · Strong price</span> 30% off or $150+ saved. <span class="badge badge-modest">Modest cut</span> 20%+ off. <span class="badge badge-routine">Routine sale</span> under 20% — the discount is real, the urgency is not. Every price was read on 28 Nov 2026 (UTC) from the store or a deals source that names it; each deal page names its source. Prices move fast on Black Friday weekend — check the store page before you buy.</p>
</section>`;
}

export function deal(d) {
  const v = verdict(d);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p><span class="badge badge-${v.key}">${escape(v.label)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="detail-price">${usd(d.price)} <s>${usd(d.was)}</s> <b>−${percentOff(d)}% · save ${usd(saving(d))}</b></p>
  <p class="detail-note">${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Link goes to the product search at ${escape(d.store)}. FridayProof earns nothing from it; the price above is what the source showed when checked.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
