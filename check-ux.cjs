const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const open = async (path) => {
    const response = await page.goto(base + path, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), 200);
    assert.doesNotMatch(await response.text(), /Загружаем поездку|Мои брони/);
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  try {
    await page.route("https://**/*", (route) => route.abort());
    let fail = true;
    await page.route("**/api/offers?*", (route) =>
      route.fulfill({
        status: fail ? 503 : 200,
        json: fail ? { error: "provider" } : { items: [] },
      }),
    );
    for (const en of [false, true]) {
      const suffix = en ? "?lang=en" : "";
      await open("/" + suffix);
      assert.equal(
        await page.locator("html").getAttribute("lang"),
        en ? "en" : "ru",
      );
      assert.equal(await page.locator("#faq details").count(), 5);
      assert.equal(await page.locator('#ideas img:not([alt=""])').count(), 0);
      if (en) {
        assert.doesNotMatch(await page.title(), /[а-яё]/i);
        assert.doesNotMatch(
          await page.locator("meta[name=description]").getAttribute("content"),
          /[а-яё]/i,
        );
      }
      await page.locator('footer a[href="/privacy' + suffix + '"]').click();
      await page.locator('a[href^="mailto:"]').waitFor();
      assert.equal(
        await page.title(),
        en ? "Privacy — Poputi" : "Конфиденциальность — Попути",
      );
      await open("/bookings" + suffix);
      assert.equal(
        await page.title(),
        en ? "My trips — Poputi" : "Мои поездки — Попути",
      );
    }
    await open("/plan");
    await page.getByText("Ошибка поиска", { exact: true }).waitFor();
    assert.doesNotMatch(await page.locator("#route").innerText(), /0\s*₽/);
    await button("Добавить первое место").click();
    await page.locator(".sheet.level2").waitFor();
    fail = false;
    await button("Повторить").click();
    await page.getByText("Ничего не найдено", { exact: true }).waitFor();
    await button("Билеты").click();
    await page.getByRole("combobox", { name: "Откуда" }).waitFor();
    await button("Отели").click();
    assert.equal(
      await page.getByRole("combobox", { name: "Откуда" }).count(),
      0,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await open("/?lang=en");
    assert.equal(
      await page.locator('main svg[width="146"]:visible').count(),
      0,
    );
    await page.locator('a[href*="sample=0"]').first().click();
    await page.locator("#route .stop").nth(2).waitFor();
    assert.equal(await page.title(), "Planner — Poputi");
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
    assert.deepEqual(errors, []);
    console.log("UX PASS");
  } finally {
    await browser.close();
  }
})();
