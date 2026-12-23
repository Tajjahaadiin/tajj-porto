import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DemoShop, products, rupiah } from '../src/shop.ts';

test('a review, edit or cancellation never consumes stock', () => {
  const shop = new DemoShop();
  shop.adjust(0, -1);
  assert.equal(shop.confirm(), undefined);
  shop.adjust(1, 1);
  shop.adjust(0, 1);
  shop.adjust(0, 1);
  const review = shop.summary();
  assert.equal(review.count, 3);
  assert.equal(rupiah(review.total), 'Rp260.000');
  assert.deepEqual(review.lines.map(l => l.name), ['Citrus', 'Cloud']);
  assert.deepEqual(shop.availability(0), { stock: 5, quantity: 2 });
  shop.adjust(0, -1);
  assert.equal(shop.summary().total, 175_000);
  shop.clear();
  assert.equal(shop.confirm(), undefined);
  assert.deepEqual(shop.availability(0), { stock: 5, quantity: 0 });
  assert.deepEqual(shop.availability(1), { stock: 3, quantity: 0 });
});

test('a confirmed order consumes each line once and keeps a stable receipt', () => {
  const shop = new DemoShop();
  shop.adjust(3, 1);
  shop.adjust(2, 1);
  shop.adjust(2, 1);
  const first = shop.confirm();
  assert.equal(first.number, 'DEMO-001');
  assert.equal(first.lines[0].color, products[2].color);
  assert.equal(shop.confirm(), undefined);
  assert.deepEqual(shop.availability(2), { stock: 2, quantity: 0 });
  assert.deepEqual(shop.availability(3), { stock: 1, quantity: 0 });
  shop.adjust(2, 1);
  assert.equal(shop.confirm().number, 'DEMO-002');
  assert.equal(first.total, 290_000);
  assert.equal(first.count, 3);
  assert.deepEqual(first.lines.map(line => line.subtotal), [190_000, 100_000]);
});

test('each product stops at its remaining stock; a fresh page starts over', () => {
  const shop = new DemoShop();
  for (const [index, {stock}] of products.entries()) {
    for (let n = 0; n <= stock; n++) shop.adjust(index, 1);
    assert.deepEqual(shop.availability(index), { stock, quantity: stock });
  }
  const order = shop.confirm();
  assert.equal(order.count, 14);
  assert.equal(order.total, 1_275_000);
  for (const index of products.keys()) {
    shop.adjust(index, 1);
    assert.deepEqual(shop.availability(index), { stock: 0, quantity: 0 });
  }
  assert.equal(shop.confirm(), undefined);
  assert.deepEqual(new DemoShop().availability(3), { stock: 2, quantity: 0 });
});
