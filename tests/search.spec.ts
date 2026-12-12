import { expect, test } from "@playwright/test";
import { buildPhotoIndex } from "../lib/photo-index";
import { searchPhotos } from "../lib/photo-search";
import { imageFrameId } from "../lib/strapi";

const index = buildPhotoIndex();

test("German and English queries match the same visual concepts", async () => {
    const catalog = await index;
    const ids = (term: string) => searchPhotos(catalog, term).map(photo => photo.id);
    expect(ids("Hund auf einer Hochzeit")).toEqual(["gallery-145"]);
    expect(ids("wedding dog")).toEqual(ids("Hund Hochzeit"));
    expect(ids("Fußball gelbe Trikots")).toContain("gallery-98");
    expect(ids("soccer yellow jerseys")).toEqual(ids("Fussball gelbe Trikots"));
    expect(ids("Hochziet")).toEqual(ids("wedding"));
    expect(ids("Goldene Stunde")).toEqual(ids("golden hour"));
    expect(ids("rote Ballons")).toContain("gallery-138");
    expect(ids("rote Ballons")).not.toContain("gallery-119");
    expect(ids("Mann im blauen Auto")).toEqual(["gallery-89"]);
    expect(ids("Konzert Schwarz-Weiß")).toContain("gallery-113");
    expect(ids("constructor")).toEqual([]);
});

test("shared frames retain their project matches without duplicates", async () => {
    const catalog = await index;
    const results = searchPhotos(catalog, "Studio8");
    expect(results.some(photo => photo.id === "gallery-113")).toBe(true);
    expect(results.some(photo => photo.category === "story")).toBe(true);
    const frames = catalog.photos.map(photo => imageFrameId(photo.src));
    expect(new Set(frames).size).toBe(frames.length);
});

test("typing and suggestions search locally and open the correct photo", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", req => {
        if (req.url().includes("/api/")) requests.push(req.url());
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Bilder suchen" }).click();
    await page.getByRole("button", { name: "Goldene Stunde" }).click();
    const field = page.getByRole("textbox", { name: "Bilder suchen" });
    await expect(field).toHaveValue("Goldene Stunde");
    await field.fill("Hochzeit Hund");
    const frames = page.locator(".photo-grid .frame");
    await expect(frames).toHaveCount(1);
    await frames.first().click();
    await expect(page.getByRole("dialog").getByRole("img")).toHaveAttribute("alt", /Labrador/);
    await page.keyboard.press("Escape");
    await field.fill("Saarbruecken bei Nacht");
    await expect(frames.first()).toBeVisible();
    expect(requests).toEqual([]);
});
