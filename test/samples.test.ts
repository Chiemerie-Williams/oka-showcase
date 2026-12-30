import assert from "node:assert/strict";
import test from "node:test";

import { amountLabel, sizeLabel, sizeOptions } from "../samples/market-measures.ts";
import { formatNigerianPhone, normalizeNigerianPhone } from "../samples/phone.ts";
import { alongPath, bearing, glidePath, kmBetween, pathAlong, pathKm, routeAhead, snapToRoute } from "../samples/route-geometry.ts";

// An L-shaped road: east for about 1.1 km, then north for about 1.1 km.
const A = { lat: 6.5, lng: 3.3 };
const CORNER = { lat: 6.5, lng: 3.31 };
const B = { lat: 6.51, lng: 3.31 };
const road = [A, CORNER, B];
const near = (actual: number, expected: number, within: number) =>
  assert.ok(Math.abs(actual - expected) <= within, `${actual} is not within ${within} of ${expected}`);

test("distance and compass bearing", () => {
  assert.equal(kmBetween(A, A), 0);
  near(kmBetween(CORNER, B), 1.112, 0.005);
  near(bearing(A, CORNER), 90, 0.1);
  near(bearing(CORNER, B), 0, 0.1);
});

test("a GPS point beside the road snaps onto it", () => {
  const s = snapToRoute(road, { lat: 6.5002, lng: 3.305 });
  assert.ok(s);
  assert.equal(s.index, 0);
  near(s.point.lat, 6.5, 1e-9);
  near(s.offM, 22.3, 0.5);
  assert.equal(snapToRoute([A], A), null);
});

test("movement follows the corner instead of cutting across", () => {
  const from = { lat: 6.5, lng: 3.305 };
  const to = { lat: 6.505, lng: 3.31 };
  const path = pathAlong(road, from, to);
  assert.equal(path.length, 3);
  assert.deepEqual(path[1], CORNER);
  assert.ok(pathKm(path) > kmBetween(from, to));
});

test("far off the route falls back to a straight line", () => {
  const lost = { lat: 6.52, lng: 3.3 };
  assert.deepEqual(pathAlong(road, lost, B), [lost, B]);
});

test("road ahead shrinks as the rider moves", () => {
  assert.ok(pathKm(routeAhead(road, { lat: 6.505, lng: 3.31 })) < pathKm(road));
});

test("position part-way along a path", () => {
  near(alongPath(road, 0).point.lng, A.lng, 1e-9);
  near(alongPath(road, 1).point.lat, B.lat, 1e-9);
  near(alongPath(road, 0.25).heading ?? -1, 90, 0.1);
});

test("the marker glides along the trail", () => {
  assert.deepEqual(glidePath([], A, B), [A, B]);
  assert.deepEqual(glidePath(road, A, B), [A, CORNER, B]);
});

test("phone numbers typed in different ways become one form", () => {
  for (const typed of ["08000000000", "0803 000 0000", "803-000-0000", "+234 803 000 0000", "2348030000000"]) {
    const expected = typed === "08000000000" ? "+2348000000000" : "+2348030000000";
    assert.equal(normalizeNigerianPhone(typed), expected);
  }
  assert.equal(normalizeNigerianPhone("0123"), null);
  assert.equal(normalizeNigerianPhone(""), null);
  assert.equal(formatNigerianPhone("+2348030000000"), "0803 000 0000");
});

test("sizes are worked out from one price, and the seller's own price wins", () => {
  const auto = sizeOptions({ unit: "derica" }, 3000);
  assert.deepEqual(auto.map((s) => [s.amount, s.price]), [[0.5, 1500], [1, 3000], [1.5, 4500]]);
  const own = sizeOptions({ unit: "derica", sizes: [{ amount: 0.5, unit: "derica", price: 1700 }] }, 3000);
  assert.equal(own.find((s) => s.amount === 0.5)?.price, 1700);
});

test("measures read the way people say them", () => {
  assert.equal(amountLabel(1.5), "1½");
  assert.equal(sizeLabel(0.5, "Derica"), "½ derica");
  assert.equal(sizeLabel(2, "Paint"), "2 paints");
  assert.equal(sizeLabel(1.5, "kg"), "1½ kg");
});
