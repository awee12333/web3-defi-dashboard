const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const FRAMES_DIR = path.join(__dirname, 'frames');
const FPS = 24;

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function captureFrames(page, count) {
    for (let i = 0; i < count; i++) {
        const padded = String(globalFrame).padStart(5, '0');
        await page.screenshot({
            path: path.join(FRAMES_DIR, `frame_${padded}.png`),
            type: 'png'
        });
        globalFrame++;
    }
}

let globalFrame = 0;

async function recordDemo() {
    if (fs.existsSync(FRAMES_DIR)) {
        fs.rmSync(FRAMES_DIR, { recursive: true });
    }
    fs.mkdirSync(FRAMES_DIR, { recursive: true });

    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    await page.goto(`file://${path.join(__dirname, 'index.html')}`, { waitUntil: 'networkidle0' });
    await sleep(1000);

    // Scene 1: Hero + Stats (3 sec)
    console.log('Scene 1: Hero & Stats...');
    await captureFrames(page, FPS * 3);

    // Scene 2: Scroll to swap (2 sec)
    console.log('Scene 2: Scroll to swap...');
    for (let i = 0; i < FPS * 2; i++) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round((i / (FPS * 2)) * 500));
        const padded = String(globalFrame).padStart(5, '0');
        await page.screenshot({ path: path.join(FRAMES_DIR, `frame_${padded}.png`) });
        globalFrame++;
    }

    // Scene 3: Swap card focus (2 sec)
    console.log('Scene 3: Swap card focus...');
    await captureFrames(page, FPS * 2);

    // Scene 4: Type amount (3 sec)
    console.log('Scene 4: Type amount...');
    await page.click('#fromAmount');
    await sleep(200);
    const amount = '1.5';
    for (const char of amount) {
        await page.keyboard.type(char, { delay: 100 });
        const padded = String(globalFrame).padStart(5, '0');
        await page.screenshot({ path: path.join(FRAMES_DIR, `frame_${padded}.png`) });
        globalFrame++;
        await sleep(100);
    }
    await captureFrames(page, FPS * 2);

    // Scene 5: Scroll to features (3 sec)
    console.log('Scene 5: Features...');
    for (let i = 0; i < FPS * 3; i++) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), 500 + Math.round((i / (FPS * 3)) * 600));
        const padded = String(globalFrame).padStart(5, '0');
        await page.screenshot({ path: path.join(FRAMES_DIR, `frame_${padded}.png`) });
        globalFrame++;
    }

    // Scene 6: Features focus (2 sec)
    console.log('Scene 6: Features focus...');
    await captureFrames(page, FPS * 2);

    // Scene 7: Back to top (2 sec)
    console.log('Scene 7: Back to top...');
    for (let i = 0; i < FPS * 2; i++) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), 1100 - Math.round((i / (FPS * 2)) * 1100));
        const padded = String(globalFrame).padStart(5, '0');
        await page.screenshot({ path: path.join(FRAMES_DIR, `frame_${padded}.png`) });
        globalFrame++;
    }

    // Final hold (2 sec)
    console.log('Scene 8: Final hold...');
    await captureFrames(page, FPS * 2);

    await browser.close();
    console.log(`Done! Captured ${globalFrame} frames`);
}

recordDemo().catch(console.error);
