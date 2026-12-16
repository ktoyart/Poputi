const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    page = await b.newPage({ viewport: { width: 1440, height: 940 } });
  const url = process.env.TEST_URL || "http://127.0.0.1:3000";
  const l = (s) => page.locator(s),
    click = (s) =>
      page.getByRole("button", { name: s, exact: true }).first().click();
  const shot = async (n) =>
    page.screenshot({ path: "/tmp/poputi-" + n + ".png" });
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
  page.on("response", (r) => {
    if (r.status() >= 400)
      console.log(r.url().split("?")[0].slice(0, 85), r.status());
  });
  try {
    await page.goto(url);
    await page.waitForTimeout(1400);
    await shot("new");
    await page.goto(url+"/plan?demo=1");
    await l("main[aria-busy=false]").waitFor();
    await page.waitForTimeout(3500);
    await shot("plan");
    await l('iframe[src^="https://yandex.ru/map-widget/"]').waitFor();
    await click("Цены");
    await l(".mapPin").first().waitFor();
    for (const width of [390, 800, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(400);
      await shot("v" + width);
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    }
    await l('.filters input[type=date]').nth(0).fill("2031-07-14");
    await l('.filters input[type=date]').nth(1).fill("2031-07-16");
    let h = await l(".handle").first().boundingBox(),
      m = await l(".city").boundingBox();
    await page.mouse.move(h.x + 40, h.y + 35);
    await page.mouse.down();
    await page.mouse.move(m.x + 90, m.y + 90, { steps: 20 });
    await page.waitForTimeout(300);
    await page.mouse.up();
    await l("#route").getByText("Дом на Неве").waitFor();
    await click("Билеты");
    await click("В маршрут");
    await click("Развлечения");
    await click("Подбор");
    await l(".face").waitFor();
    await page.waitForTimeout(600);
    await shot("deck");
    await page.keyboard.press("ArrowRight");
    await l("#route").getByText("Прогулка по каналам").waitFor();
    await page.reload();
    await l("main[aria-busy=false]").waitFor();
    await l("#route")
      .getByText(/19.500/)
      .waitFor();
    await click("Поделиться");
    await l('a[href^="http"][href*="/trip/"]').waitFor();
    const link = await l('a[href^="http"][href*="/trip/"]').getAttribute(
      "href",
    );
    const other = await b.newPage();
    await other.goto(link);
    await other.getByText("Дом на Неве").waitFor();
    await click("Оформить бронь");
    await l("input[name=name]").fill("Тест Тестов");
    await l("input[name=email]").fill("test@example.com");
    await l("[name=consent]").check();
    await click("Продолжить");
    await click("К оплате");
    await page.getByRole("button", { name: /Оплатить/ }).click();
    await l("dialog a").click();
    await page.waitForURL("**/bookings#*");
    await page.getByText("Подтверждена", { exact: true }).waitFor();
    const id = page.url().split("#")[1];
    const pay = { data: { action: "pay", id } };
    assert.equal(
      (await page.request.post(url + "/api/booking", pay)).status(),
      200,
    );
    assert.equal(
      (await other.request.post(url + "/api/booking", pay)).status(),
      404,
    );
    await page.reload();
    assert.equal(await l("main section").count(), 1);

    await page.getByText("Повторить поездку").first().click();
    await l("#route")
      .getByText(/19.500/)
      .waitFor();
    await click("Сохранить маршрут");
    await l('.tools a[href*="bookings"]').click();
    await page.getByText("Личная копия").first().waitFor();
    const privateId = await page
      .locator("main div[id]")
      .first()
      .getAttribute("id");
    await other.goto(url + "/plan?restore=" + privateId);
    await other.getByText("Страница недоступна").waitFor();
    assert.equal(await other.locator(".planner").count(), 0);
    await page.request.post(url + "/api/booking", {
      data: { action: "remove", id: link.split("/").pop() },
    });
    await other.goto(link);
    await other.getByText("Страница недоступна").waitFor();
    await page.goto(url + "/plan?sample=1");
    await page.setViewportSize({ width: 390, height: 844 });
    await l("main[aria-busy=false]").waitFor();
    await l('iframe[src^="https://yandex.ru/map-widget/"]').waitFor();
    await click("Цены");
    await l(".mapPin").first().waitFor();
    await page.waitForTimeout(1700);
    await shot("phone");
    await l(".mobileNav button").last().click();
    await l(".face").waitFor();
    await page.waitForTimeout(500);
    const box = await l(".face").boundingBox();
    await page.mouse.move(box.x + 200, box.y + 150);
    await page.mouse.down();
    await page.mouse.move(box.x + 25, box.y + 150, { steps: 10 });
    await page.mouse.up();
    await click("Вернуть");
    await page.waitForTimeout(600);
    await shot("swipe");
    console.log("PASS");
  } catch (e) {
    await shot("fail");
    console.log((await l("body").innerText()).slice(-400));
    throw e;
  } finally {
    await b.close();
  }
})();
