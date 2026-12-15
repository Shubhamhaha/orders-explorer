import { expect, it, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { loadOrders } from './loadOrders';
import { summarize } from '../components/Overview';
import { ordersToCsv } from '../export/csv';
import { compileFilter } from '../filter/compile';

afterEach(() => vi.unstubAllGlobals());

it('loads the original snapshot, merges duplicates and preserves filtered totals', async () => {
  const bytes = gzipSync(readFileSync('data/orders.json'));
  vi.stubGlobal('fetch', async url => {
    expect(url).toBe('./orders.json.gz');
    return new Response(bytes);
  });
  const {orders,stats} = await loadOrders();
  expect(stats).toEqual({rawCount:50030,duplicatesRemoved:30,skipped:0});
  expect(new Set(orders.map(o => o.id)).size).toBe(50000);
  const summary = summarize(orders);
  expect(summary.monthly).toHaveLength(36);
  expect(summary.monthly[0]).toBe(1416);
  expect(summary.monthly[12]).toBe(1466);
  expect(summary.monthly[24]).toBe(1479);
  expect(summary.monthly.reduce((a,b) => a+b)).toBe(50000);
  const groups = [['status','in','delivered'],['region','in','EAST'],['amount','gt','1000']]
    .map(([field,op,v]) => ({id:field, conditions:[{id:field,field,op,value:[v]}]}));
  for (const [i,n] of [27540,4510,1839].entries()) {
    expect(orders.filter(compileFilter(groups.slice(0,i+1))).length).toBe(n);
  }
  expect(ordersToCsv(orders.slice(0,2)).trim().split('\n')).toHaveLength(3);
}, 15000);

it('handles empty and fractional values', () => {
  expect(summarize([]).average).toBeNull();
  const result = summarize([0.1, 0.2, null].map(amount => ({createdAt:null,status:'pending',amount})));
  expect(result.value).toBe(.3);
  expect(result.average).toBe(.15);
});

it('stops abandoned loads', async () => {
  const controller = new AbortController();
  controller.abort();
  await expect(loadOrders(controller.signal)).rejects.toMatchObject({name:'AbortError'});
});
