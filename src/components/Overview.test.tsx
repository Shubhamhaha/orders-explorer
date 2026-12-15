import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Overview } from './Overview';
import { normalizeOrders } from '../data/normalize';

it('renders chart labels and totals for a filtered row and an empty result', () => {
  const {orders} = normalizeOrders([{id:'ORD-0000001', status:'delivered', amount:1234, createdAt:'2025-02-10'}]);
  const html = renderToStaticMarkup(<Overview rows={orders}/>);
  expect(html).toContain('100.0% delivered');
  expect(html).toContain('Feb 2025 1 order');
  expect(html).toContain('1,234.00');
  expect(renderToStaticMarkup(<Overview rows={[]}/>)).toContain('No orders');
});
