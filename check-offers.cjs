const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({ viewport: { width: 1360, height: 890 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 125)));
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  const first = () => p.locator(".result").first();
  const shot = (name) => p.screenshot({ path: "/tmp/po-" + name + ".png" });
  const trip = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("poputi2:live")));
  const post = (data) => p.request.post(base + "/api/booking", { data });
  let saved;
  try {
    await p.goto(base + "/plan", { waitUntil: "domcontentloaded" });
    await first().locator('a[href^="https://101hotels.com"]').waitFor();
    await p.waitForTimeout(1500);
    await shot("hotel");
    console.log((await first().innerText()).slice(0, 200));
    await button("В маршрут").click();
    await p.locator("#route .seller").waitFor();
    await button("Билеты").click();
    await p
      .locator(
        '.result a[href*="travel.yandex.ru"], .result a[href*="tutu.ru"]',
      )
      .first()
      .waitFor();
    await shot("rail");
    await button("В маршрут").click();
    await p.locator("#route .seller").nth(1).waitFor();
    await button("Развлечения").click();
    await first().locator('a[href*="afisha.ru"]').waitFor();
    await button("В маршрут").click();
    await p.locator("#route .seller").nth(2).waitFor();
    await button("К бронированию").click();
    await p.locator("dialog .seller").nth(2).waitFor();
    await shot("booking");
    await p.keyboard.press("Escape");
    const t = await trip();
    const bill = await (
      await p.request.post(base + "/api/route", { data: t })
    ).json();
    assert.equal(
      bill.total.amount,
      Math.round(
        t.stops.reduce((a, s) => a + (s.offer.data.price || 0), 0) * 100,
      ) / 100,
    );
    assert(bill.items.some((i) => i.unpriced));
    const result = await post({ action: "draft", trip: t });
    assert.equal(result.status(), 200);
    saved = (await result.json()).id;
    t.stops[0].offer.data.price = 1;
    assert.equal((await post({ action: "draft", trip: t })).status(), 400);
    await p.goto(base + "/plan?restore=" + saved, {
      waitUntil: "domcontentloaded",
    });
    await p.locator("#route .seller").nth(2).waitFor();
    await p.setViewportSize({ width: 390, height: 860 });
    await p.getByRole("combobox", { name: "Гости" }).click();
    await p.getByRole("option", { name: "2", exact: true }).click();
    await p.locator('.result a[href*="adults=2"]').first().waitFor();
    await p.waitForTimeout(800);
    await shot("mobile");
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
    assert(
      !(await trip()).stops.some((s) => s.offer.data.provider === "hotel"),
    );
    await button("Цены").click();
    await p.locator(".mapPin").first().waitFor();
    assert.deepEqual(errors, []);
    console.log("OFFERS PASS");
  } catch (e) {
    console.log(errors, (await p.locator("body").innerText()).slice(0, 535));
    await shot("fail");
    throw e;
  } finally {
    if (saved) await post({ action: "remove", id: saved });
    await b.close();
  }
})();
