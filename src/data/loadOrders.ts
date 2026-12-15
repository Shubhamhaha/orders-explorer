import { normalizeOrders } from './normalize';

export async function loadOrders(signal?: AbortSignal) {
  signal?.throwIfAborted();
  const embedded = typeof document !== 'undefined' && document.getElementById('orders-data')?.textContent;
  const url = embedded ? 'data:application/gzip;base64,' + embedded : './orders.json.gz';
  const response = await fetch(url, {signal});
  if (!response.ok || !response.body) throw new Error('Could not load order data (HTTP ' + response.status + ').');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const raw: unknown = await new Response(stream).json();
  signal?.throwIfAborted();
  return normalizeOrders(raw);
}
