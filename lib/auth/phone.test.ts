/* Run with: npm test  (Node's built-in test runner; Node >= 22 strips TS types). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { isValidIranMobile, normalizePhone } from "./phone.ts";

test("normalizePhone: canonical local form", () => {
  assert.equal(normalizePhone("09123456789"), "09123456789");
});

test("normalizePhone: +98 country code", () => {
  assert.equal(normalizePhone("+989123456789"), "09123456789");
});

test("normalizePhone: 98 country code without plus", () => {
  assert.equal(normalizePhone("989123456789"), "09123456789");
});

test("normalizePhone: bare 10 digits", () => {
  assert.equal(normalizePhone("9123456789"), "09123456789");
});

test("normalizePhone: 0098 international prefix", () => {
  assert.equal(normalizePhone("00989123456789"), "09123456789");
});

test("normalizePhone: +98 with trunk zero and spaces", () => {
  assert.equal(normalizePhone("+98 0912 345 6789"), "09123456789");
});

test("normalizePhone: strips dashes/spaces", () => {
  assert.equal(normalizePhone("0912-345 6789"), "09123456789");
});

test("normalizePhone: Persian digits", () => {
  assert.equal(normalizePhone("۰۹۱۲۳۴۵۶۷۸۹"), "09123456789");
});

test("normalizePhone: Arabic digits", () => {
  assert.equal(normalizePhone("٠٩١٢٣٤٥٦٧٨٩"), "09123456789");
});

test("normalizePhone: rejects landline / wrong prefix / wrong length / letters / empty", () => {
  for (const bad of ["02112345678", "08123456789", "0912345678", "091234567890", "0912abc4567", "", null, undefined]) {
    assert.equal(normalizePhone(bad as string), null, `expected ${bad} to be invalid`);
  }
});

test("isValidIranMobile", () => {
  assert.equal(isValidIranMobile("+989123456789"), true);
  assert.equal(isValidIranMobile("09123456789"), true);
  assert.equal(isValidIranMobile("12345"), false);
  assert.equal(isValidIranMobile("02112345678"), false);
});
