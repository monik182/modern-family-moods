import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
const list = async (tag) => {
  const items = await p.$$eval("a, button", (els) => els.map((e) => `${e.tagName} "${e.innerText.trim().replace(/\n/g, " / ").slice(0, 50)}" ${e.getAttribute("href") ?? ""}`));
  console.log(`--- ${tag} ${p.url()}\n` + items.join("\n"));
};
await p.goto("https://modern-family-moods.monik182.workers.dev/");
await p.waitForTimeout(2500);
await list("home");
await p.getByText("Sad", { exact: true }).first().click();
await p.waitForTimeout(2500);
console.log((await p.innerText("body")).slice(0, 700));
await list("mood");
console.log("sections/articles:", await p.$$eval("article, li", (e) => e.length));
await b.close();
