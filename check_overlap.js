import puppeteer from 'puppeteer';

(async () => {
    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.goto('http://localhost:5173/login');

        // Login as admin
        await page.waitForSelector('input[type="email"]');
        await page.type('input[type="email"]', 'rizal@palma-shipyard.com');
        await page.type('input[type="password"]', 'password');
        await page.click('button[type="submit"]');

        // Wait for dashboard to load
        await page.waitForSelector('.bg-blue-600', { timeout: 10000 }); // Wait for the test button to appear
        await new Promise(r => setTimeout(r, 1000));

        // Find which element is exactly at 567, 293 (where the subagent clicked the test button)
        const elementInfo = await page.evaluate(() => {
            const el = document.elementFromPoint(567, 293);
            if (!el) return 'NULL_ELEMENT';

            return {
                tagName: el.tagName,
                className: el.className,
                id: el.id,
                outerHTML: el.outerHTML.substring(0, 200) + '...'
            };
        });

        console.log("ELEMENT OVERLAPPING AT 567, 293 IS:");
        console.log(JSON.stringify(elementInfo, null, 2));

        // Verify bounding box of the test button itself
        const buttonBox = await page.evaluate(() => {
            const btn = document.querySelector('button.bg-blue-600');
            if (!btn) return null;
            const rect = btn.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        });

        console.log("ACTUAL BUTTON BOUNDING BOX:");
        console.log(JSON.stringify(buttonBox, null, 2));

        await browser.close();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
})();
