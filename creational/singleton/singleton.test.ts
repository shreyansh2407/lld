// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { TokenMachine } from "./1-lazy";
import { EagerTokenMachine } from "./2-eager";
import { HiddenReception, Reception, TokenCounter } from "./4-dependency-injection";
import { Db } from "./5-async";

test("lazy: everyone gets the same object", () => {
  assert.equal(TokenMachine.getInstance(), TokenMachine.getInstance());
});

test("eager: everyone gets the same object", () => {
  assert.equal(EagerTokenMachine.getInstance(), EagerTokenMachine.getInstance());
});

test("TypeScript blocks `new` from outside", () => {
  // @ts-expect-error: the constructor is private
  const second = new TokenMachine();
  // It is a compile-time check only: at runtime a second object was made.
  assert.notEqual(second, TokenMachine.getInstance());
});

test("the Singleton problem: old data stays for the next user", () => {
  const first = new HiddenReception().welcome();
  const second = new HiddenReception().welcome(); // a new desk, but not a fresh count
  assert.notEqual(first, second);
});

test("injection: a test can pass in a fake", () => {
  assert.equal(new Reception({ next: () => 99 }).welcome(), "Your token is 99");
});

test("injection: each test can start fresh", () => {
  assert.equal(new Reception(new TokenCounter()).welcome(), "Your token is 1");
});

test("async: a failed connection can be tried again, then it is shared", async () => {
  await assert.rejects(Db.getInstance(() => Promise.reject(new Error("db is down"))));

  let connections = 0;
  const connect = async () => ({ id: ++connections });
  const [a, b] = await Promise.all([Db.getInstance(connect), Db.getInstance(connect)]);
  assert.equal(a, b);
  assert.equal(connections, 1);
});
