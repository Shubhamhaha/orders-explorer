import { useMemo } from 'react';
import type { Order } from '../types';
import { formatCount, formatINR, titleCase } from '../utils/format';

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
// Calendar range of the supplied snapshot, held fixed across filters.
const start = 2023 * 12 + 9;
const labels = Array.from({length: 36}, (_,i) => months[(start+i)%12] + ' ' + Math.floor((start+i)/12));
const states = ['delivered','shipped','processing','pending','cancelled'];

export function summarize(rows: Order[]) {
  const monthly = labels.map(() => 0);
  const counts: Record<string, number> = Object.fromEntries(states.map(s => [s,0]));
  let paise = 0, priced = 0;
  for (const row of rows) {
    if (row.createdAt !== null) {
      const date = new Date(row.createdAt);
      const index = date.getUTCFullYear()*12 + date.getUTCMonth() - start;
      if (index >= 0 && index < monthly.length) monthly[index]++;
    }
    counts[row.status]++;
    if (row.amount !== null) {
      paise += Math.round(row.amount * 100);
      priced++;
    }
  }
  return {monthly, counts, value: paise/100, average: priced ? paise/100/priced : null};
}

export function Overview({rows}: {rows: Order[]}) {
  const {monthly, counts, value, average} = useMemo(() => summarize(rows), [rows]);
  const max = Math.max(1, ...monthly);
  return <section className="overview" aria-label="Summary of filtered orders">
    <article className="totals">
      <div>Order value<strong>{formatINR(value)}</strong></div>
      <div>Average order<strong>{formatINR(average)}</strong></div>
    </article>
    <article className="volume">
      <h2>Monthly orders <small>Oct 2023 – Sep 2026 · UTC</small></h2>
      <div className="bars">{monthly.map((n,i) =>
        <div key={i} tabIndex={0} aria-label={labels[i]+' '+formatCount(n)+(n === 1 ? ' order' : ' orders')} data-count={labels[i]+' · '+formatCount(n)}>
          <i style={{height: (100*n/max)+'%'}}/>{i % 6 === 2 && <span>{labels[i].slice(0,3)} ’{labels[i].slice(-2)}</span>}
        </div>)}</div>
    </article>
    <article className="mix">
      <h2>Order status <small>{rows.length ? (counts.delivered*100/rows.length).toFixed(1)+'% delivered' : 'No orders'}</small></h2>
      <div className="stack">{states.map(s => <i key={s} className={'st-'+s} style={{flex:counts[s]}}/>)}</div>
      <div className="legend">{states.map(s => <span key={s}><i className={'dot st-'+s}/>{titleCase(s)} <b>{formatCount(counts[s])}</b></span>)}</div>
    </article>
  </section>;
}
