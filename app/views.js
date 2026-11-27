// HTML builders for Bargain Beacon's pages. Every value from the data is
// escaped before it reaches the page; links are the store URLs from data.js.

import { DEALS, VERDICTS, COMPARE_GROUPS } from './data.js';
import { money, percentOff, saved, priceLabel, wasLabel, checkedLabel, escape } from './format.js';

function verdictPill(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

function storeChip(deal) {
  return `<span class="store">${escape(deal.store)}</span>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top">
    <span class="category">${escape(deal.category)}</span>
    ${verdictPill(deal)}
  </div>
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h2>
  <p class="card-store">${storeChip(deal)}</p>
  <p class="card-price"><strong>${escape(priceLabel(deal))}</strong>
    <s>${escape(wasLabel(deal))}</s>
    <span class="off">−${percentOff(deal)}%</span></p>
  <p class="card-save">You save ${money(saved(deal))}</p>
  <p class="card-checked">Checked ${escape(checkedLabel(deal.checked))}</p>
  <p class="card-actions">
    <a class="btn" href="${escape(deal.url)}" target="_blank" rel="noopener">View at ${escape(deal.store)} ↗</a>
    <a class="btn btn-ghost" href="#/deal/${encodeURIComponent(deal.id)}">Details</a>
  </p>
</article>`;
}

function compareStrip() {
  const blocks = COMPARE_GROUPS.map((group) => {
    const rows = group.dealIds
      .map((id) => DEALS.find((d) => d.id === id))
      .filter(Boolean)
      .map(
        (d, i) => `<li>${i === 0 ? '<strong>Best: </strong>' : ''}${escape(d.store)} — <strong>${escape(priceLabel(d))}</strong> <s>${escape(wasLabel(d))}</s> <a href="${escape(d.url)}" target="_blank" rel="noopener">view ↗</a></li>`,
      )
      .join('');
    return `<section class="compare">
  <h2>Same product, compared across stores</h2>
  <h3>${escape(group.title)}</h3>
  <ul>${rows}</ul>
  <p>${escape(group.note)}</p>
</section>`;
  }).join('');
  return blocks;
}

function statsBar(deals) {
  const total = deals.length;
  const avg = total === 0 ? 0 : Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / total);
  const best = total === 0 ? 0 : Math.max(...deals.map((d) => percentOff(d)));
  const savedTotal = deals.reduce((s, d) => s + saved(d), 0);
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  return `<section class="stats" aria-label="Deal summary">
  <div><strong>${total}</strong><span>verified deals</span></div>
  <div><strong>${avg}%</strong><span>average discount</span></div>
  <div><strong>${best}%</strong><span>biggest discount</span></div>
  <div><strong>${money(savedTotal)}</strong><span>total savings</span></div>
  <div><strong>${newLows}</strong><span>new lows</span></div>
</section>`;
}

export function listPage(deals, state) {
  const cards = deals.length === 0
    ? '<p class="empty">No deals match those filters. <a href="#/">Clear the filters</a>.</p>'
    : deals.map(dealCard).join('\n');
  return `${statsBar(DEALS)}
<h1>Black Friday deals, checked today</h1>
<p class="lede">Every price below was read at the store or in a deals roundup that names the store, on <strong>27 Nov 2026</strong>. Each deal carries its check time, its source, and an honest verdict: a new low, a strong price, or a routine sale.</p>
${compareStrip()}
<section class="filters" aria-label="Search and filters">
  <label>Search <input id="q" type="search" placeholder="Try “airpods”, “TV”, “Dyson”…" value="${escape(state.q)}"></label>
  <label>Category
    <select id="f-category">
      <option value="">All categories</option>
      ${state.categories.map((c) => `<option value="${escape(c)}"${state.category === c ? ' selected' : ''}>${escape(c)}</option>`).join('')}
    </select>
  </label>
  <label>Store
    <select id="f-store">
      <option value="">All stores</option>
      ${state.stores.map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`).join('')}
    </select>
  </label>
  <label>Discount
    <select id="f-minoff">
      <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
      <option value="30"${state.minOff === 30 ? ' selected' : ''}>30% off or more</option>
      <option value="40"${state.minOff === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Verdict
    <select id="f-verdict">
      <option value="">Any verdict</option>
      <option value="new-low"${state.verdict === 'new-low' ? ' selected' : ''}>New lows only</option>
      <option value="strong"${state.verdict === 'strong' ? ' selected' : ''}>Strong prices only</option>
      <option value="routine"${state.verdict === 'routine' ? ' selected' : ''}>Routine sales only</option>
    </select>
  </label>
  <label>Sort by
    <select id="f-sort">
      <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
      <option value="savings"${state.sort === 'savings' ? ' selected' : ''}>Most dollars saved</option>
      <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
      <option value="verdict"${state.sort === 'verdict' ? ' selected' : ''}>Best verdict first</option>
    </select>
  </label>
</section>
<p class="count" role="status">Showing <strong>${deals.length}</strong> of ${DEALS.length} deals.</p>
<div class="grid">${cards}</div>
<p class="fineprint">Prices were checked on 27 Nov 2026 and can change fast in Black Friday week — confirm the price at the store before you buy. Monthly prices are marked /mo. This site is not affiliated with any store named here.</p>`;
}

export function detailPage(deal) {
  const others = DEALS.filter((d) => d.title === deal.title && d.id !== deal.id);
  const othersHtml = others.length === 0
    ? ''
    : `<section class="also">
  <h2>Same product elsewhere</h2>
  <ul>${others.map((d) => `<li>${escape(d.store)} — <strong>${escape(priceLabel(d))}</strong> <s>${escape(wasLabel(d))}</s> <a href="${escape(d.url)}" target="_blank" rel="noopener">view ↗</a></li>`).join('')}</ul>
</section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="category">${escape(deal.category)}</span>
    ${verdictPill(deal)}
  </div>
  <h1>${escape(deal.title)}</h1>
  <p class="detail-store">${storeChip(deal)}</p>
  <p class="detail-price"><strong>${escape(priceLabel(deal))}</strong>
    <s>${escape(wasLabel(deal))}</s>
    <span class="off">−${percentOff(deal)}%</span></p>
  <p class="detail-save">You save ${money(saved(deal))} off the usual price of ${money(deal.was)}${deal.per === 'month' ? ' per month' : ''}.</p>
  <dl class="facts">
    <dt>Is it really a deal?</dt>
    <dd><strong>${escape(VERDICTS[deal.verdict].label)}.</strong> ${escape(deal.evidence)}</dd>
    <dt>Price checked</dt>
    <dd>${escape(checkedLabel(deal.checked))}</dd>
    <dt>Read in</dt>
    <dd>${escape(deal.source)}</dd>
    <dt>Category</dt>
    <dd>${escape(deal.category)}</dd>
  </dl>
  <p><a class="btn btn-big" href="${escape(deal.url)}" target="_blank" rel="noopener">View it at ${escape(deal.store)} ↗</a></p>
  <p class="fineprint">Check the price again at the store before you buy — Black Friday prices move during the day.</p>
</article>
${othersHtml}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all ${DEALS.length} deals</a>.</p>`;
}
