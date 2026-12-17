import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";

const URL = "https://modern-family-moods.monik182.workers.dev/";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

const boxes = {};
const center = async (name, loc) => {
  const b = await loc.boundingBox();
  boxes[name] = { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };
};
const settle = async () => {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1800);
};
const shot = async (name, full = false) => {
  await settle();
  await page.screenshot({ path: `shots/${name}.png`, fullPage: full });
};
const dialog = page.locator("dialog.reveal[open]");
const surprise = page.locator('a[href="/random"]').first();
const sad = page.locator('a[href="/mood/sad"]').first();
const stay = page.getByRole("button", { name: "Stay in the mood" });
const another = page.getByRole("button", { name: "Another one" });
const back = page.getByRole("button", { name: "Back to moods" });

await page.goto(URL);
await sad.waitFor();
await shot("01-home");
await shot("01-home-full", true);
await center("tile-sad", sad);
await center("surprise", surprise);

await sad.click();
await dialog.waitFor();
await shot("02-sad-lift");
await center("stay", stay);

await stay.click();
await shot("03-sad-stay");
await center("another-mood", another);

await another.click();
await shot("04-sad-stay-another");
await center("back", back);

await back.click();
await dialog.waitFor({ state: "detached" });
await shot("05-home-again");

await surprise.click();
await dialog.waitFor();
await shot("06-random");
await center("another-random", another);

await another.click();
await shot("07-random-another");

writeFileSync("shots/boxes.json", JSON.stringify(boxes, null, 2));
console.log(boxes);
await browser.close();
