import test from 'node:test';
import assert from 'node:assert/strict';
import { PriceService } from '../dist/price.service.js';

test('Yahoo symbols, Thai time, shared cache and errors', async t => {
  const service = new PriceService();
  const fetchMock = t.mock.method(globalThis, 'fetch', url => {
    const symbol = decodeURIComponent(new URL(url).pathname.split('/').pop());
    if (symbol === 'UNKNOWN') return new Response('', { status: 404 });
    if (symbol === 'BUSY') return new Response('', { status: 429 });
    const meta = { symbol, regularMarketTime: 1704067200, regularMarketPrice: 0.00234, currency: 'USD' };
    return Response.json({ chart: { result: [{ meta }] } });
  });
  for (const symbol of ['GC=F', 'PTT.BK', 'BTC-USD', '^GSPC', 'THB=X', 'AAPL']) {
    const values = await Promise.all([service.getPrice(symbol), service.getPrice(symbol.toLowerCase())]);
    assert.equal(values[0], values[1]);
    assert.ok(values[0].startsWith(symbol + ' ราคาล่าสุด 0.00234 USD'));
    assert.match(values[0], /07:00:00/);
  }
  await service.getPrice('GC=F');
  assert.equal(fetchMock.mock.callCount(), 6);
  assert.throws(() => service.getPrice('../'), { status: 400 });
  await assert.rejects(service.getPrice('UNKNOWN'), { status: 404 });
  await assert.rejects(service.getPrice('BUSY'), { status: 503 });
  await assert.rejects(service.getPrice('NVDA'), { status: 503 });
  assert.equal(fetchMock.mock.callCount(), 8);
});
