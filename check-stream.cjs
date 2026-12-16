const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://localhost:3000";

(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({
    viewport: { width: 1360, height: 890 },
    reducedMotion: "no-preference",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const l = (selector) => p.locator(selector);
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  p.setDefaultTimeout(10000);
  try {
    let release;
    const pending = new Promise((resolve) => {
      release = resolve;
    });
    let finishOld;
    const oldSearch = new Promise((resolve) => {
      finishOld = resolve;
    });
    const calls = [0, 0, 0, 0];
    await p.clock.install();
    await p.route("https://**/*", (route) => route.abort());
    await p.route("**/api/offers?*", async (route) => {
      const q = new URL(route.request().url()).searchParams;
      if (q.get("source") !== "hotel")
        return route.fulfill({ json: { items: [] } });
      const page = Number(q.get("page"));
      if (q.get("guests") === "2") await oldSearch;
      if (q.get("guests") === "3" && page === 1)
        return route.fulfill({ status: 503, json: { error: "provider" } });
      calls[page]++;
      await pending;
      if (page === 1 && calls[page] === 2)
        return route.fulfill({ status: 503, json: { error: "provider" } });
      const items = Array.from({ length: 5 }, (_, i) => {
        const id = 100 + 4 * (page - 1) + i;
        return {
          signature: "0".repeat(64),
          data: {
            id,
            provider: "hotel",
            title: "Отель " + id,
            city: 0,
            price: id * 10,
            lat: 59.94,
            lng: 30.3,
            start: q.get("start"),
            end: q.get("end"),
            guests: Number(q.get("guests")),
            address: "Санкт-Петербург",
            detail: "",
            url: "https://101hotels.com/" + id + "?adults=" + q.get("guests"),
            checked: new Date().toISOString(),
          },
        };
      });
      return route.fulfill({ json: { items } });
    });
    await p.goto(base + "/plan", { waitUntil: "domcontentloaded" });
    await l("main[aria-busy=false] .travelLoader").waitFor();
    await p.waitForTimeout(600);
    assert.equal(
      await l(".travelHorizon").evaluate(
        (e) => getComputedStyle(e).animationName,
      ),
      "skyline",
    );
    await l(".sheet").screenshot({ path: "/tmp/po-loader.png" });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(450);
    await p.screenshot({ path: "/tmp/po-loader-mobile.png" });
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await l(".travelHorizon").evaluate(
        (e) => getComputedStyle(e).animationName,
      ),
      "none",
    );
    await p.setViewportSize({ width: 1360, height: 890 });
    release();
    const bottom = () =>
      l(".sheet").evaluate((e) => (e.scrollTop = e.scrollHeight));
    const count = (n) =>
      p.waitForFunction(
        (n) => document.querySelectorAll(".result").length === n,
        n,
      );
    await count(5);
    await bottom();
    await count(9);
    await bottom();
    await count(13);
    for (let i = 0; i < 2; i++) {
      await bottom();
      await l(".loopMark").waitFor();
      await bottom();
      await count(13);
    }
    assert.deepEqual(calls, [0, 1, 1, 1]);
    await p.clock.fastForward(306000);
    await l(".sourceStatus button").waitFor();
    await count(13);
    await p.clock.fastForward(33000);
    await l(".sourceStatus button").waitFor({ state: "detached" });
    assert.equal(calls[1], 3);
    await button("Подбор").click();
    const face = (n) =>
      l(".face")
        .getByText("Отель " + n, { exact: true })
        .waitFor();
    for (let i = 0; i < 15; i++) {
      await face(100 + (i % 13));
      await button("Пропустить").click();
    }
    await face(102);
    await button("Вернуть").click();
    await face(101);
    await button("На карту").click();
    const guests = p.getByRole("combobox", { name: "Гости" });
    const started = p.waitForRequest(
      (r) => r.url().includes("source=hotel") && r.url().includes("guests=2"),
    );
    await guests.click();
    await p.getByRole("option", { name: "2", exact: true }).click();
    await started;
    await guests.click();
    await p.getByRole("option", { name: "3", exact: true }).click();
    await l('.result a[href*="adults=3"]').first().waitFor();
    finishOld();
    await p.waitForTimeout(300);
    assert.equal(await l('.result a[href*="adults=2"]').count(), 0);
    assert.equal(await l(".result h3").first().innerText(), "Отель 104");
    assert.deepEqual(errors, []);
    console.log("STREAM PASS");
  } finally {
    await b.close();
  }
})();
