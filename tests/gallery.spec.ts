import { expect, test } from "@playwright/test";

test("the viewer follows the displayed order after filtering and shuffling", async ({ page }) => {
    await page.goto("/");
    const frames = page.locator(".photo-grid .frame");
    const total = await frames.count();
    await page.getByRole("button", { name: "Hochzeiten" }).click();
    await expect.poll(() => frames.count()).toBeLessThan(total);
    const count = await frames.count();
    await page.getByRole("button", { name: "Kleine Bilder" }).click();
    await page.getByRole("button", { name: "Neu mischen" }).click();
    await frames.first().click();
    const viewer = page.getByRole("dialog", { name: "Bildansicht" });
    await expect(viewer).toContainText(`1 / ${count}`);
    await page.keyboard.press("ArrowLeft");
    await expect(viewer).toContainText(`${count} / ${count}`);
    await page.keyboard.press("Escape");
    await expect(frames.first()).toBeFocused();
});

test("clearing an empty search restores the gallery", async ({ page }) => {
    await page.goto("/");
    const frames = page.locator(".photo-grid .frame");
    const total = await frames.count();
    await page.getByRole("button", { name: "Bilder suchen" }).click();
    await page.getByRole("textbox").fill("zzzzz-unknown-zzzzz");
    await page.getByRole("button", { name: "Alle Bilder zeigen" }).click();
    await expect(frames).toHaveCount(total);
});

test.describe("mobile gallery", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });

    test("mobile headers keep search and hide shuffle and grid controls", async ({ page }) => {
        await page.goto("/");
        for (const width of [320, 390, 768]) {
            await page.setViewportSize({ width, height: 844 });
            await expect(page.getByRole("button", { name: /Neu mischen|Große Bilder|Kleine Bilder/ })).toHaveCount(0);
            const brand = page.locator(".wordmark");
            const logo = await brand.boundingBox();
            const search = page.getByRole("button", { name: "Bilder suchen" });
            const left = await search.boundingBox();
            const right = await page.getByRole("button", { name: "Menü" }).boundingBox();
            expect(logo!.x + logo!.width / 2).toBeCloseTo(width / 2, 0);
            expect(left!.x + left!.width).toBeLessThan(logo!.x);
            expect(logo!.x + logo!.width).toBeLessThan(right!.x);
            expect(left!.y).toBe(right!.y);
            await search.tap();
            expect(await brand.boundingBox()).toEqual(logo);
            await expect(page.locator(".mobile-search svg")).toBeVisible();
            await expect(page.locator(".photo-search > svg")).toBeHidden();
            await expect(page.getByRole("textbox", { name: "Bilder suchen" })).toBeVisible();
            await page.getByRole("button", { name: "Suche schließen" }).tap();
        }
    });

    test("mobile search opens directly from the menu and portraits stay in Alle", async ({ page }) => {
        await page.goto("/");
        await expect(page.getByRole("button", { name: "Porträts" })).toHaveCount(0);
        await expect(page.locator('.photo-grid img[src*="DSCF_0451"]')).toHaveCount(1);
        const menu = page.getByRole("button", { name: "Menü" });
        await menu.tap();
        await page.getByRole("button", { name: "Bilder suchen" }).tap();
        await expect(menu).toHaveAttribute("aria-expanded", "false");
        await expect(page.getByRole("textbox", { name: "Bilder suchen" })).toBeFocused();
    });

    test("search accepts input before the gallery finishes loading", async ({ page }) => {
        await page.goto("/pricing");
        let resume!: () => void;
        const loading = new Promise<void>(resolve => { resume = resolve; });
        await page.route(/\/\?search=1/, async route => {
            await loading;
            await route.continue();
        });
        const field = page.getByRole("textbox", { name: "Bilder suchen" });
        try {
            await page.getByRole("link", { name: "Bilder suchen" }).tap();
            await expect(field).toBeFocused();
            await page.keyboard.type("Sommer");
            await expect(page).toHaveURL("/pricing");
        } finally {
            resume();
        }
        await expect(page).toHaveURL("/?search=1");
        await expect(field).toBeFocused();
        await expect(field).toHaveValue("Sommer");
    });

    test("every secondary page opens gallery search from the mobile header", async ({ page }) => {
        for (const path of ["/portfolio", "/pricing", "/kontakt", "/impressum"]) {
            await page.goto(path);
            await page.getByRole("link", { name: "Bilder suchen" }).tap();
            await expect(page.getByRole("textbox", { name: "Bilder suchen" })).toBeFocused();
            await page.getByRole("button", { name: "Suche schließen" }).tap();
            await expect(page).toHaveURL("/");
            await page.goBack();
            await expect(page).toHaveURL(path);
        }
    });

    test("mobile menu rows accept taps at either edge", async ({ page }) => {
        await page.goto("/");
        for (const [label, path, right] of [["Preise", "/pricing", true], ["Projekte", "/portfolio", false]] as const) {
            await page.getByRole("button", { name: "Menü" }).tap();
            const menu = page.locator("#navigation");
            const panel = await menu.boundingBox();
            const row = await menu.getByRole("link", { name: label }).boundingBox();
            await page.touchscreen.tap(panel!.x + (right ? panel!.width - 6 : 6), row!.y + row!.height / 2);
            await expect(page).toHaveURL(path);
        }
    });

    test("the QR link opens the sharing dialog with navigation closed", async ({ page }) => {
        await page.goto("/qr");
        const dialog = page.getByRole("dialog", { name: "Website teilen" });
        await expect(dialog).toBeVisible();
        const code = dialog.getByRole("img").locator("svg");
        await expect(code).toBeVisible();
        const box = await code.boundingBox();
        expect(box!.width).toBeGreaterThanOrEqual(200);
        expect(box!.height).toEqual(box!.width);
        await dialog.getByRole("button", { name: "Schließen" }).tap();
        await expect(page.getByRole("button", { name: "Menü" })).toHaveAttribute("aria-expanded", "false");
    });

    test("the lightbox tracks edge swipes and keeps keyboard focus visible on demand", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.goto("/pricing");
        await page.goto("/portfolio");
        await page.locator(".project .frame").first().tap();
        const dialog = page.getByRole("dialog", { name: "Bildansicht" });
        await expect(dialog).toBeFocused();
        await expect(dialog).toHaveCSS("outline-style", "none");
        await expect(page.locator("html")).toHaveCSS("overscroll-behavior-x", "none");
        const session = await page.context().newCDPSession(page);
        const stage = dialog.locator(".viewer-stage");
        for (const [from, to, expected] of [[387, 180, 2], [3, 220, 1], [190, 172, 1]]) {
            await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y: 400 }] });
            await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: to, y: 400 }] });
            await expect(stage).toHaveCSS("transform", `matrix(1, 0, 0, 1, ${to - from}, 0)`);
            await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
            await expect(dialog).toContainText(`${expected} / 17`);
            await expect(page).toHaveURL("/portfolio");
        }
        await expect(stage).toHaveCSS("transform", "none");
        await page.keyboard.press("Tab");
        const close = dialog.getByRole("button", { name: "Schließen" });
        await expect(close).toBeFocused();
        await expect(close).toHaveCSS("outline-style", "solid");
        await close.tap();
        await expect(page.locator("html")).toHaveCSS("overscroll-behavior-x", "auto");
    });

    test("swipe works without motion and closing restores the gallery", async ({ page }) => {
        await page.goto("/");
        await page.getByRole("button", { name: "Sport", exact: true }).tap();
        await page.locator(".photo-grid .frame").first().tap();
        const viewer = page.getByRole("dialog", { name: "Bildansicht" });
        await expect(viewer).toBeVisible();
        const session = await page.context().newCDPSession(page);
        await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 300, y: 400 }] });
        await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 90, y: 400 }] });
        await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await expect(viewer).toContainText("2 /");
        await expect(viewer.evaluate(el => el.getAnimations({ subtree: true }).length)).resolves.toBe(0);
        await viewer.getByRole("button", { name: "Schließen" }).tap();
        await expect(viewer).toBeHidden();
    });
});

test("switching grid size keeps the current photograph in view", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 2000));
    const frames = page.locator(".photo-grid .frame");
    const index = await frames.evaluateAll(items => items.findIndex(item => {
        const rect = item.getBoundingClientRect();
        return rect.top < innerHeight / 2 && rect.bottom > innerHeight / 2;
    }));
    expect(index).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Kleine Bilder" }).click();
    await expect(frames.nth(index)).toBeInViewport({ ratio: 0.9 });
});

test("the navigation returns when scrolling up through the gallery", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header");
    const brand = header.locator(".wordmark");
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(brand).not.toBeInViewport();
    await expect(page.getByRole("button", { name: "Neu mischen" })).toBeInViewport();
    await page.evaluate(() => window.scrollBy(0, -100));
    await expect(brand).toBeInViewport({ ratio: 1 });
    await header.getByRole("link", { name: "Kontakt" }).click();
    await expect(page.getByRole("heading", { name: "Kontakt" })).toBeVisible();
});

test("mobile actions stay clear of category labels while scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 450));
    await expect(page.locator("header")).toHaveAttribute("data-floating", "");
    const search = await page.getByRole("button", { name: "Bilder suchen" }).boundingBox();
    const categories = await page.getByRole("group", { name: "Kategorien" }).boundingBox();
    expect(search!.y + search!.height).toBeLessThan(categories!.y);
});

test("the gallery ends with a link to the shooting packages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Pakete und Preise ansehen/ }).click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole("button", { name: "Porträt Details" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Event Details" })).toBeVisible();
});
