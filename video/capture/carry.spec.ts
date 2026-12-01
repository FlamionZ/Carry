import { test, expect, type Browser, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as hold } from "node:timers/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createCommunity, enroll, openCommunity, readFrameImages, waitForServiceWorker } from "../../e2e/helpers";
import { installFakeCamera } from "../../e2e/fake-camera";

const output = fileURLToPath(new URL("../.capture/", import.meta.url));
const viewport = { width: 400, height: 800 };
const message = "Meet at the north gate at 4:15.";

async function recordPhone(browser: Browser, id: string, name: string, baseURL: string, errors: string[]) {
  const context = await browser.newContext({
    baseURL,
    viewport,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    locale: "en-US",
    timezoneId: "Asia/Jakarta",
    recordVideo: { dir: join(output, "raw"), size: viewport },
  });
  await context.addInitScript(installFakeCamera);
  const started = performance.now();
  const page = await context.newPage();
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.origin !== baseURL) errors.push("External request to " + url.origin);
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (event) => {
    if (event.type() === "error") errors.push(event.text());
  });
  await page.goto("/");
  await page.getByLabel("Display name").fill(name);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your communities" })).toBeVisible();
  expect(await waitForServiceWorker(page)).toBe(true);
  await expect(page.getByText("Offline-ready", { exact: true })).toBeVisible();
  return { id, context, page, started };
}

async function cameraTransfer(from: Page, to: Page) {
  const images = await readFrameImages(from);
  await to.goto("/scan");
  await to.evaluate((frames) => window.__carryFakeCamera!.show(frames), images);
  await to.getByRole("button", { name: "Open camera" }).click();
}

async function top(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0));
}

test("record the Carry offline camera demo", async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error("A production preview URL is needed.");
  await mkdir(output, { recursive: true });
  const errors: string[] = [];
  const segments: Record<string, { start: number; end: number }> = {};
  async function film(id: string, action: () => Promise<void>, linger = 1700) {
    console.log("Recording " + id);
    const start = performance.now();
    await action();
    await hold(linger);
    segments[id] = { start, end: performance.now() };
  }

  const A = await recordPhone(browser, "A", "Alex", baseURL, errors);
  const B = await recordPhone(browser, "B", "Sam", baseURL, errors);
  const C = await recordPhone(browser, "C", "Chris", baseURL, errors);
  const phones = [A, B, C];

  await film("offline", async () => {
    await Promise.all(phones.map(async ({ context, page }) => {
      await context.setOffline(true);
      await page.reload();
      await expect(page.getByText("No connection", { exact: true })).toBeVisible();
      await expect(page.getByText("Offline-ready", { exact: true })).toBeVisible();
    }));
  }, 2400);

  await film("enroll", async () => {
    await createCommunity(A.page, "Campus Volunteers");
    await enroll(A.page, B.page, "Sam", async (from, to) => {
      await hold(650);
      await cameraTransfer(from, to);
    });
  });
  await enroll(A.page, C.page, "Chris", cameraTransfer);

  await film("send", async () => {
    await openCommunity(A.page);
    await A.page.getByRole("link", { name: "Write" }).click();
    await A.page.locator("label", { has: A.page.getByRole("radio", { name: "Change" }) }).click();
    await A.page.getByLabel("Message", { exact: true }).fill(message);
    await hold(1250);
    await A.page.getByRole("button", { name: "Create packet" }).click();
    await expect(A.page.getByRole("img", { name: /^QR frame/ })).toBeVisible();
    await hold(900);
    await cameraTransfer(A.page, B.page);
    await expect(B.page.getByText(message, { exact: true })).toBeVisible();
    await top(B.page);
  });

  await film("relay", async () => {
    await B.page.getByRole("button", { name: "Relay this packet" }).click();
    await cameraTransfer(B.page, C.page);
    await expect(C.page.getByText(message, { exact: true })).toBeVisible();
    await expect(C.page.getByText("Unknown member on this device", { exact: true })).toBeVisible();
    await top(C.page);
  });

  await film("return", async () => {
    await C.page.getByRole("button", { name: "Acknowledge", exact: true }).click();
    await expect(C.page.getByRole("heading", { name: "Acknowledgement" })).toBeVisible();
    await cameraTransfer(C.page, B.page);
    await expect(B.page.getByText("Chris acknowledged Alex's message")).toBeVisible();
    await top(B.page);
  });

  await openCommunity(A.page);
  await expect(A.page.getByText("Shown", { exact: true })).toBeVisible();
  await film("confirm", async () => {
    await hold(1250);
    await B.page.getByRole("button", { name: "Relay this packet" }).click();
    await cameraTransfer(B.page, A.page);
    await expect(A.page.getByText("Acknowledged", { exact: true })).toBeVisible();
    await top(A.page);
  }, 2500);

  await film("ledger", async () => {
    await openCommunity(A.page);
    await A.page.getByRole("tab", { name: "Ledger" }).click();
    const ledger = A.page.getByRole("tabpanel", { name: "Ledger" });
    await expect(ledger.getByText("1 member acknowledged", { exact: true })).toBeVisible();
    await expect(ledger.getByText("You → Sam → Chris", { exact: true })).toBeVisible();
    await expect(ledger.getByText("Chris → Sam → you", { exact: true })).toBeVisible();
    await top(A.page);
  }, 3200);

  for (const { page } of phones) {
    await expect(page.getByText("No connection", { exact: true })).toBeVisible();
  }
  expect(errors).toEqual([]);

  const tracks = await Promise.all(phones.map(async ({ id, context, page, started }) => {
    const video = page.video();
    if (!video) throw new Error("Recording was not started for " + id);
    const ended = performance.now();
    await context.close();
    await video.saveAs(join(output, id + ".webm"));
    return { id, started, ended };
  }));
  await writeFile(join(output, "recording.json"), JSON.stringify({ tracks, segments }, null, 2) + "\n");
});
