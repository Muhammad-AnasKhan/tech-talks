import { test } from "node:test";
import assert from "node:assert/strict";
import { subtotal, cartTotal } from "../src/cart.js";

const items = [
  { name: "Karak chai", price: 300, qty: 2 },
  { name: "Samosa", price: 150, qty: 4 },
];

test("subtotal adds price × qty", () => {
  assert.equal(subtotal(items), 1200);
});

test("no discount: subtotal plus shipping", () => {
  assert.equal(cartTotal(items), 1450);
});

test("10% discount is applied before shipping", () => {
  assert.equal(cartTotal(items, 10), 1330);
});

test("free shipping from Rs 2000", () => {
  assert.equal(cartTotal([{ name: "Chai box", price: 2500, qty: 1 }]), 2500);
});
