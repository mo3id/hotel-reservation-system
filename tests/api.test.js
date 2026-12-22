import assert from "node:assert/strict";
import test from "node:test";

process.env.AUTH_SECRET = "test-secret";

const { hashPassword, verifyPassword, createToken, readToken } = await import("../api/_lib/auth.js");
const { nightsBetween, nextId, requireDate } = await import("../api/_lib/validation.js");
const { rooms, roomTypes } = await import("../api/_data/rooms.js");

test("passwords are hashed with a salt and verified", () => {
  const stored = hashPassword("secret123");
  assert.match(stored, /^scrypt\$[0-9a-f]+\$[0-9a-f]+$/);
  assert.equal(verifyPassword("secret123", stored), true);
  assert.equal(verifyPassword("secret124", stored), false);
  assert.equal(verifyPassword("secret123", hashPassword("secret123")), true, "same password, different salt");
});

test("legacy plain-text passwords still verify", () => {
  assert.equal(verifyPassword("123456", "123456"), true);
  assert.equal(verifyPassword("123456", "000000"), false);
});

test("session tokens round-trip and reject tampering", () => {
  const token = createToken({ id: 7, email: "guest@example.com" });
  const claims = readToken(token);
  assert.equal(claims.sub, 7);
  assert.equal(readToken(`${token}x`), null);
  assert.equal(readToken("not-a-token"), null);
});

test("nights are counted in whole days without timezone drift", () => {
  assert.equal(nightsBetween("2026-12-21", "2026-12-23"), 2);
  assert.equal(nightsBetween("2026-12-31", "2027-01-01"), 1);
  assert.equal(nightsBetween("2026-12-21", "2026-12-21"), 0);
});

test("date input must be YYYY-MM-DD", () => {
  assert.equal(requireDate("2026-12-21", "Check-in"), "2026-12-21");
  assert.throws(() => requireDate("21/12/2026", "Check-in"));
  assert.throws(() => requireDate(undefined, "Check-in"));
});

test("ids continue after the highest existing row", () => {
  assert.equal(nextId([]), 1);
  assert.equal(nextId([{ id: 3 }, { id: 9 }, { id: "x" }]), 10);
});

test("every room has a type the filter offers and a local photo", () => {
  assert.equal(rooms.length, 20);
  for (const room of rooms) {
    assert.ok(roomTypes.includes(room.type), `${room.title} has a known type`);
    assert.match(room.image, /^\/images\/rooms\/room-\d{2}\.jpg$/);
  }
  assert.ok(roomTypes.includes("Double"), "the Double filter matches rooms");
  assert.ok(rooms.some((r) => r.type === "Double"), "at least one Double room exists");
});
