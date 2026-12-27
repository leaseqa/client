import { expect, type Page, test } from "@playwright/test";

const LEASE = { name: "lease.pdf", mimeType: "application/pdf" };
const PHOTO = { name: "photo.png", mimeType: "image/png" };
type NamedFile = typeof LEASE;

async function openAsGuest(page: Page) {
  await page.goto("/auth/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.goto("/ai-review");
  await expect(page).toHaveURL(/\/ai-review$/);
}

async function openChooser(page: Page) {
  const chooser = page.waitForEvent("filechooser", { timeout: 5_000 });
  await page.locator(".acet-file-upload-surface").click();
  return chooser;
}

const choose = async (page: Page, file: NamedFile) =>
  (await openChooser(page)).setFiles({ ...file, buffer: Buffer.from("content") });

async function drop(page: Page, file: NamedFile) {
  const dataTransfer = await page.evaluateHandle(({ name, mimeType }) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["content"], name, { type: mimeType }));
    return transfer;
  }, file);
  await page.locator(".acet-file-upload").dispatchEvent("drop", { dataTransfer });
}

test.describe("ai review upload", () => {
  test("clicking the upload surface opens the native file chooser", async ({ page }) => {
    await openAsGuest(page);
    await openChooser(page);
  });

  // A refused drop used to clear the chosen file without a word, and the
  // dialog took any file at all.
  for ( const [how, add] of [["dropped", drop], ["chosen in the dialog", choose]] as const ) {
    test(`a photo ${how} is refused with the reason, and the lease stays`, async ({ page }) => {
      await openAsGuest(page);
      const surface = page.locator(".acet-file-upload-surface");
      const refusal = page.locator(".acet-file-upload").getByRole("alert");

      await add(page, PHOTO);
      await expect(refusal).toHaveText("photo.png is not a PDF or .docx file.");
      await expect(page.getByRole("button", { name: "Start review" })).toBeDisabled();

      await choose(page, LEASE);
      await expect(surface).toContainText("lease.pdf");
      await expect(refusal).toHaveCount(0);

      await add(page, PHOTO);
      await expect(refusal).toHaveText("photo.png is not a PDF or .docx file.");
      await expect(surface).toContainText("lease.pdf");
      await expect(page.getByRole("button", { name: "Start review" })).toBeEnabled();
    });
  }
});
