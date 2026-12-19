// Cart pricing for a small online chai shop.

export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// discountPercent is a whole number, e.g. 10 means 10% off.
export function cartTotal(items, discountPercent = 0) {
  const sub = subtotal(items);
  const discount = sub * (discountPercent / 100);
  const shipping = sub >= 2000 ? 0 : 250;
  return Math.round((sub - discount + shipping) * 100) / 100;
}
