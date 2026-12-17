const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      /hydration|hydrated|Minified React error/.test(message.text())
    )
      errors.push(message.text());
  });
  const open = async (path) => {
    const response = await page.goto(base + path, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), 200);
    if (path === "/" || path === "/?lang=en")
      await page.locator(".destination:not([inert])").waitFor();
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
    await open("/");
    const destination = page.getByRole("combobox", {
      name: "Найти другой город",
    });
    await destination.fill("Сочи");
    await page.getByRole("option", { name: /^Сочи/ }).first().click();
    await page.locator("main[aria-busy=false]").waitFor();
    assert.equal(
      await page.getByRole("combobox", { name: "Куда" }).inputValue(),
      "Сочи",
    );
    await page.getByText("Ошибка поиска", { exact: true }).waitFor();
    assert.doesNotMatch(await page.locator("#route").innerText(), /0\s*₽/);
    await button("Подбор").click();
    await page
      .locator(".deck")
      .getByText("Ошибка поиска.", { exact: false })
      .waitFor();
    await button("На карту").click();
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
    await open("/plan?demo=1");
    await page.locator("main[aria-busy=false]").waitFor();
    const card = page.locator(".handle").first();
    const recalculated = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/route") &&
        r.request().postDataJSON()?.stops.length === 1 &&
        r.ok(),
    );
    await card.dragTo(page.locator(".city"), {
      targetPosition: { x: 80, y: 112 },
      steps: 20,
    });
    await recalculated;
    await page.locator("#route").getByText("Дом на Неве").waitFor();
    await button("Билеты").click();
    await page
      .locator(".result")
      .filter({ hasText: "Рейс в Пулково" })
      .getByRole("button", { name: "В маршрут" })
      .click();
    await button("Ниже").first().click();
    assert.equal(
      await page.locator(".stop h3").first().innerText(),
      "Дом на Неве",
    );
    await button("Отменить").click();
    assert.equal(
      await page.locator(".stop h3").first().innerText(),
      "Рейс в Пулково",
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
    await page.locator(".mobileNav button").last().click();
    const face = page.locator(".face").first();
    await face.waitFor();
    const box = await face.boundingBox();
    await page.mouse.move(box.x + 40, box.y + 110);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 10, box.y + 110, { steps: 14 });
    await page.mouse.up();
    await page.locator("#route .stop").nth(3).waitFor();
    await button("Undo").first().click();
    assert.equal(await page.locator("#route .stop").count(), 3);
    for (const path of [
      "/",
      "/?lang=en",
      "/bookings",
      "/privacy",
      "/plan?sample=1#route",
    ]) {
      await open(path);
      if (path.includes("plan"))
        await page.locator("main[aria-busy=false]").waitFor();
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({
          width,
          height: width === 1440 ? 1000 : 900,
        });
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
          path + " at " + width,
        );
        if (process.env.UX_SCREENSHOTS && [320, 390, 1440].includes(width)) {
          const name =
            path.slice(1).split("?")[0] || (path === "/" ? "home" : "english");
          if (path === "/" || path === "/?lang=en")
            await page
              .locator("main img")
              .evaluateAll((images) =>
                Promise.all(images.map((image) => image.decode())),
              );
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            );
          });
          await page.screenshot({
            path: "/tmp/poputi-ux-" + name + width + ".png",
            animations: "disabled",
          });
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log("UX PASS");
  } catch (error) {
    console.log(errors, (await page.locator("body").innerText()).slice(0, 480));
    await page.screenshot({ path: "/tmp/poputi-ux-failure.png" });
    throw error;
  } finally {
    await browser.close();
  }
})();
