import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const html = await readFile("index.html", "utf8");
const browser = await chromium.launch({ headless: true });
try {
  await mkdir("docs", { recursive: true });
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 960 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://preview.test/**", (route) =>
      route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
    );
    await page.route("**/portraits.jpg", route => route.fulfill({path:"portraits.jpg",contentType:"image/jpeg"}));
    await page.route("**/type.css", r=>r.fulfill({path:"type.css",contentType:"text/css"}));
    await page.goto("https://preview.test/negotiation-lab/");
    const capture = async (name) => {
      assert.deepEqual(errors, []);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.screenshot({ path: "docs/" + name + "-" + width + ".png", fullPage: true });
    };
    await page.locator("h1").waitFor();
    await page.evaluate(async () => { const img = new Image(); img.src = "portraits.jpg"; await img.decode(); });
    await page.evaluate(()=>document.fonts.ready);
    await capture("home");
    await page.locator(".case").first().click();
    if (width === 1440) {
      assert.equal(await page.locator(".replies").evaluate(el=>el===document.activeElement),true);
      await page.locator("aside button").press("3");
      assert.equal(await page.locator(".option").count(),4);
      await page.locator(".option").first().press("1");
    }
    else await page.locator(".option").first().click();
    await page.getByRole("checkbox").check();
    assert.match(await page.locator("#trade").innerText(), /50,200/);
    await page.getByRole("slider").press("ArrowLeft");
    assert.equal(await page.locator(".balance.behind b").innerText(),"−$300");
    await page.getByRole("slider").press("ArrowRight");
    await page.locator("#match").press("Enter");
    assert.equal(await page.getByRole("slider").inputValue(), "51800");
    assert.match(await page.locator("#net").innerText(), /matches/);
    for (let i = 0; i < 4; i++) await page.getByRole("slider").press("Shift+ArrowRight");
    assert.equal(await page.getByRole("slider").inputValue(), "52000");
    await page.getByText("Send offer", { exact: false }).click();
    await page.getByText("Review choices").click();
    await page.getByText("Your result was $50,200", { exact: false }).waitFor();
    await capture("detail");
    await page.close();
  }
} finally {
  await browser.close();
}
