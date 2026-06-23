const puppeteer = require("puppeteer");

async function generatePdf({ url, margin = {} }) {
  const browser = await puppeteer.launch({
    headless: true,
    // Use a custom Chrome/Chromium via PUPPETEER_EXECUTABLE_PATH if set;
    // otherwise fall back to the Chromium that Puppeteer bundles. This keeps
    // the service working across Windows, macOS, and Linux hosts.
    ...(process.env.PUPPETEER_EXECUTABLE_PATH
      ? { executablePath: process.env.PUPPETEER_EXECUTABLE_PATH }
      : {}),
    args: ["--no-sandbox"],
    defaultViewport: {
      width: 750,
      height: 500,
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: false,
      isLandscape: false,
    },
  });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
  await page.emulateMediaType("screen");

  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,
    //margin: {top: margin.top || "2cm",right: margin.right || "0.5cm",bottom: margin.bottom || "2cm",left: margin.left || "0.5cm",},
  });
  await browser.close();
  return Buffer.from(pdf);
}

module.exports = generatePdf;
