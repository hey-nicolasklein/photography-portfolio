import { expect, test } from "@playwright/test";

test("packages open independently and offer a matching inquiry", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByRole("link", { name: "Event anfragen" })).toHaveCount(0);
    await page.locator(".package").first().click();
    await expect(page.getByRole("link", { name: "Porträt anfragen" })).toBeVisible();
    const event = page.getByRole("button", { name: /Event/ });
    await event.press("Enter");
    await expect(event).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Online-Galerie für 90 Tage")).toBeVisible();
    await page.keyboard.press("Tab");
    const inquiry = page.getByRole("link", { name: "Event anfragen" });
    await expect(inquiry).toBeFocused();
    await expect(inquiry).toHaveAttribute("href", "mailto:hello@nicolasklein.photography?subject=Event%20anfragen");
    await page.keyboard.press("Escape");
    await expect(event).toBeFocused();
    await expect(event).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("button", { name: "Porträt Schließen" })).toHaveAttribute("aria-expanded", "true");
});

test("package controls stay put and the card closes around the inquiry", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    await page.goto("/pricing");
    await expect(page.getByText("ab 250 € pro Shooting")).toBeVisible();
    await expect(page.getByText("ab 500 € pro Tag")).toBeVisible();
    const card = page.locator(".package").last();
    const toggle = card.getByRole("heading", { name: /Event/ }).getByRole("button");
    const icon = toggle.locator("svg");
    await card.scrollIntoViewIfNeeded();
    const center = () => icon.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return [Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2)];
    });
    const before = await center();
    await icon.hover();
    await expect(icon).toHaveCSS("transform", "none");
    await icon.click();
    await expect(toggle).toHaveAccessibleName(/Schließen/);
    const inquiry = card.getByRole("link");
    // Playwright scrolls even a trial click into view if the link is still sliding in.
    await card.locator(".package-details").evaluate(async sheet => {
        await Promise.all(sheet.getAnimations().map(animation => animation.finished));
    });
    expect(await center()).toEqual(before);
    await inquiry.click({ trial: true });
    await icon.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await card.click({ position: { x: 30, y: 160 } });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await card.click({ position: { x: 30, y: 160 } });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("package examples change the cover independently of details", async ({ page }) => {
    await page.goto("/pricing");
    const card = page.locator(".package").last();
    await expect(card.getByRole("img", { name: /Zwei Sänger/ })).toBeVisible();
    await card.getByRole("button", { name: "Weiterblättern" }).click();
    await expect(card.getByRole("img", { name: /Zwei Gitarristen/ })).toBeVisible();
    await expect(card.getByRole("button", { name: "Event Details" })).toHaveAttribute("aria-expanded", "false");
});

test("package, project inquiry and footer share a left edge", async ({ page }) => {
    await page.goto("/pricing");
    for (const width of [375, 593, 760, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const positions = await page.locator(".packages, .custom-project, .site-footer span").evaluateAll(
            elements => elements.map(element => element.getBoundingClientRect().left),
        );
        expect(positions).toHaveLength(3);
        expect(new Set(positions).size).toBe(1);
    }
});
