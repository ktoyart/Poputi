import assert from "node:assert/strict";
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
async function send(path, body) {
  return fetch(base + "/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
const stop = (id, time) => ({ id, time, date: "2031-07-14", minutes: 120 });
const trip = {
  city: 0,
  start: "2031-07-14",
  end: "2031-07-16",
  guests: 1,
  mode: "driving",
  stops: [stop(4, "16:00"), stop(5, "17:00")],
};
const result = await (await send("route", trip)).json();
assert.ok(result.conflicts.some((v) => v.includes("пересекается")));
assert.equal(result.total.amount, 2100);
const slower = await (await send("route", { ...trip, mode: "walking" })).json();
assert.ok(slower.legs[0].durationSec > result.legs[0].durationSec);
assert.equal((await send("route", { ...trip, end: trip.start })).status, 400);
const booking = {
  action: "checkout",
  trip,
  contacts: { names: ["Test User"], email: "test@example.com", consent: true },
  accept: false,
  total: 2100,
  id: crypto.randomUUID(),
};
assert.equal((await send("booking", booking)).status, 400);
assert.equal(
  (await send("booking", { ...booking, accept: true, total: 1 })).status,
  409,
);
assert.equal(
  (
    await send("booking", {
      ...booking,
      accept: true,
      trip: { ...trip, guests: 3, stops: [stop(1, "14:00")] },
      contacts: {
        ...booking.contacts,
        names: ["Test One", "Test Two", "Test Three"],
      },
      total: 12600,
    })
  ).status,
  409,
);
assert.equal(
  (
    await send("booking", {
      ...booking,
      accept: true,
      contacts: { ...booking.contacts, consent: false },
    })
  ).status,
  400,
);
assert.equal(
  (await fetch(base + "/api/catalog?city=0&bbox=invalid")).status,
  400,
);
console.log("PASS API");
