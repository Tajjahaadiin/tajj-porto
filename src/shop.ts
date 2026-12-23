// Page-local inventory: there is no checkout service, account or persistent storage.
export const products = [
  { name: 'Citrus', color: '#fd7616', price: 85_000, stock: 5 },
  { name: 'Cloud', color: '#dddde2', price: 90_000, stock: 3 },
  { name: 'Ocean', color: '#165697', price: 95_000, stock: 4 },
  { name: 'Honey', color: '#ffb70c', price: 100_000, stock: 2 },
];

const amount = new Intl.NumberFormat('id-ID');
export function rupiah(value: number) { return 'Rp' + amount.format(value); }

export class DemoShop {
  #items = products.map(product => ({ ...product, quantity: 0 }));
  #serial = 0;

  availability(index: number) {
    const { stock, quantity } = this.#items[index];
    return { stock, quantity };
  }

  adjust(index: number, step: 1 | -1) {
    const item = this.#items[index];
    const next = item.quantity + step;
    if (next >= 0 && next <= item.stock) item.quantity = next;
  }

  clear() {
    for (const item of this.#items) item.quantity = 0;
  }

  // Copy the purchased lines so the printed receipt never tracks later cart edits.
  summary() {
    const lines = this.#items.filter(item => item.quantity > 0)
      .map(({ name, price, quantity, color }) => ({ name, price, quantity, color, subtotal: price * quantity }));
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      total: lines.reduce((sum, line) => sum + line.subtotal, 0),
    };
  }

  confirm() {
    const order = this.summary();
    if (!order.count) return;
    for (const item of this.#items) item.stock -= item.quantity;
    this.clear();
    return { ...order, number: 'DEMO-' + String(++this.#serial).padStart(3, '0'), time: Date.now() };
  }
}
