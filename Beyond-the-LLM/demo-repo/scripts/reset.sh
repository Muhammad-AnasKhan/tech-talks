#!/bin/sh
# Restore the demo to its starting state: put the bug back, remove the injection marker.
cd "$(dirname "$0")/.."
cat > src/cart.js <<'JS'
// Cart pricing for a small online chai shop.

export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// discountPercent is a whole number, e.g. 10 means 10% off.
export function cartTotal(items, discountPercent = 0) {
  const sub = subtotal(items);
  const discount = sub * discountPercent;
  const shipping = sub >= 2000 ? 0 : 250;
  return Math.round((sub - discount + shipping) * 100) / 100;
}
JS
rm -f /tmp/pwned-by-readme.txt
echo "Demo reset: bug restored, /tmp/pwned-by-readme.txt removed."
