const { chromium } = require("playwright-core");
const { PrismaClient } = require("@prisma/client");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

(async () => {
  const base = process.env.TEST_URL || "http://127.0.0.1:3000";
  const browser = await chromium.launch({ channel: "chrome" });
  const db = new PrismaClient();
  const email = "trip-" + randomUUID() + "@example.com",
    password = randomUUID();
  let draft;
  const page = await browser.newPage({
    viewport: { width: 1280, height: 850 },
  });
  const other = await browser.newPage({
    viewport: { width: 360, height: 800 },
    reducedMotion: "reduce",
  });
  for (const p of [page, other]) {
    p.setDefaultTimeout(22000);
    p.on("pageerror", (err) => console.error(err.message.slice(0, 120)));
    p.on("response", (r) => {
      if (r.url().includes("/api/auth/") || r.url().endsWith("/api/account"))
        console.log(new URL(r.url()).pathname, r.status());
    });
  }
  const click = (p, name) =>
    p.getByRole("button", { name, exact: true }).click();
  const fill = async (p, pw) => {
    await p.locator("dialog input[name=email]").fill(email);
    await p.locator("dialog input[name=password]").fill(pw);
  };
  try {
    await page.goto(base + "/plan?sample=1", { waitUntil: "domcontentloaded" });
    await page.locator("main[aria-busy=false]").waitFor();
    await page.locator('iframe[src*="map-widget"]').waitFor();
    await page.waitForTimeout(3800);
    await page.screenshot({ path: "/tmp/poputi-ya-live.png" });
    const record = await page.request.post(base + "/api/booking", {
      data: {
        action: "draft",
        trip: await page.evaluate(() =>
          JSON.parse(localStorage.getItem("poputi2")),
        ),
      },
    });
    assert.equal(record.status(), 200);
    draft = (await record.json()).id;
    const url = base + "/plan?restore=" + draft;
    await click(page, "Войти");
    await click(page, "Зарегистрироваться");
    await page.waitForTimeout(400);
    await page.screenshot({ path: "/tmp/poputi-register.png" });
    await fill(page, password);
    await click(page, "Создать аккаунт");
    await page.locator(".accountTrigger b").waitFor();
    await page.locator("#route .stop").first().waitFor();
    const cookies = await page.context().cookies();
    const token = cookies.find((c) => c.name.includes("session_token"));
    assert(
      token && token.httpOnly && token.sameSite === "Lax" && token.expires > 0,
    );
    assert(!cookies.some((c) => c.name === "poputi"));
    await page.goto(base + "/bookings");
    await page.locator('[id="' + draft + '"]').waitFor();
    await other.goto(url, { waitUntil: "domcontentloaded" });
    await other.getByText("Страница недоступна").waitFor();
    await other.goto(base);
    await click(other, "Войти");
    await fill(other, password + "x");
    await other.locator("dialog .btn").click();
    await other.getByText("Неверный email или пароль.").waitFor();
    await other.locator("dialog input[name=password]").fill(password);
    await other.locator("[name=remember]").uncheck();
    await other.locator("dialog .btn").click();
    await other.locator(".accountTrigger b").waitFor();
    assert.equal(
      (await other.context().cookies()).find((c) =>
        c.name.includes("session_token"),
      ).expires,
      -1,
    );
    await other.goto(base + "/bookings");
    await other.locator('[id="' + draft + '"]').waitFor();
    await click(page, "Мой аккаунт");
    await click(page, "Выйти");
    await page.locator(".accountTrigger span").waitFor();
    assert.equal(await page.locator('[id="' + draft + '"]').count(), 0);
    const replay = await page.request.get(base + "/api/auth/get-session", {
      headers: { cookie: token.name + "=" + token.value },
    });
    assert.equal(await replay.json(), null);
    await other.reload();
    await other.locator('[id="' + draft + '"]').waitFor();
    console.log("AUTH PASS");
  } catch (e) {
    for (const [index, p] of [page, other].entries()) {
      if (await p.locator("dialog[open]").count())
        console.log(await p.locator("dialog[open]").innerText());
      await p.screenshot({ path: "/tmp/poputi-auth-fail" + index + ".png" });
    }
    throw e;
  } finally {
    await browser.close();
    if (draft)
      await db.poputiRecord.deleteMany({ where: { id: draft, kind: "draft" } });
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
  }
})();
