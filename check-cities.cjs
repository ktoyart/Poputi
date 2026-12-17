const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const rows = require("./app/plan/cities.json");
const base = process.env.TEST_URL || "http://localhost:3000";
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 1366, height: 840 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const input = (name) => p.getByRole("combobox", { name, exact: true });
  const option = (name) => p.getByRole("option", { name });
  const trip = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("poputi2:live")));
  const shot = (name) => p.screenshot({ path: "/tmp/po-" + name + ".png" });
  p.setDefaultTimeout(7500);
  try {
    assert.equal(rows.length, require("./lib/city-codes.json").length);
    assert(rows.length > 1100);
    assert(
      rows.every(
        ([name, region, y, x]) =>
          name && region && y > 40 && y < 83 && x >= -180 && x <= 180,
      ),
    );
    await p.route("**/api/offers?*", (route) =>
      route.fulfill({ json: { items: [] } }),
    );
    await p.route("https://**/*", (route) =>
      route.fulfill({ body: "", contentType: "text/html" }),
    );
    await p.goto(base + "/plan", { waitUntil: "domcontentloaded" });
    await p.locator("main[aria-busy=false]").waitFor();
    const to = input("Куда"),
      from = input("Откуда");
    await to.fill("киров");
    await option(/Калужская область/)
      .first()
      .waitFor();
    await p.waitForTimeout(380);
    await shot("city-menu");
    await option(/^Киров.*Калужская область/)
      .first()
      .click();
    await p.waitForTimeout(280);
    assert.equal(rows[(await trip()).city][1], "Калужская область");
    await to.fill("Sochi");
    await to.press("Enter");
    await p.locator('iframe[title*="Сочи"]').waitFor({ state: "attached" });
    assert.equal((await trip()).city, 3);
    assert.equal(await from.count(), 0);
    await p.getByRole("button", { name: "Билеты", exact:true }).click();
    await from.fill("спб");
    await from.press("Enter");
    await p.waitForTimeout(200);
    assert.equal((await trip()).origin, 0);
    await to.fill("Бугры");
    await to.press("Escape");
    assert.equal(await to.inputValue(), "Сочи");
    await input("Гости").click();
    await input("Гости").press("ArrowDown");
    await input("Гости").press("Enter");
    await p.waitForTimeout(250);
    assert.equal((await trip()).guests, 2);
    await p.getByRole("button", { name: "Фильтры" }).click();
    await input("Сортировка").click();
    await option("Дешевле").click();
    await input("Транспорт").click();
    await option("Пешком").click();
    await p.waitForTimeout(300);
    assert.equal((await trip()).mode, "walking");
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.locator("main[aria-busy=false]").waitFor();
    assert.equal(await to.inputValue(), "Сочи");
    await p.setViewportSize({ width: 375, height: 812 });
    await to.fill("влад");
    await option(/Владивосток/).waitFor();
    await p.waitForTimeout(320);
    await shot("city-mobile");
    const box = await p.getByRole("listbox").boundingBox();
    assert(box.x >= 0 && box.x + box.width <= 375);
    await option(/Владивосток/).click();
    await p.waitForTimeout(280);
    const v = await trip();
    assert.equal(rows[v.city][0], "Владивосток");
    assert.equal(
      (await p.request.post(base + "/api/route", { data: v })).status(),
      200,
    );
    assert.equal(
      (
        await p.request.post(base + "/api/route", {
          data: { ...v, city: rows.length },
        })
      ).status(),
      400,
    );
    assert.equal(
      (
        await p.request.post(base + "/api/route", {
          data: {
            ...v,
            stops: [{ id: 1, date: v.start, time: "12:00", minutes: 30 }],
          },
        })
      ).status(),
      400,
    );
    assert.deepEqual(errors, []);
    console.log("CITIES PASS");
  } catch (e) {
    await shot("city-fail");
    console.log(errors);
    throw e;
  } finally {
    await browser.close();
  }
})();
