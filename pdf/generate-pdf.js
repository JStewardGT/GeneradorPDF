const puppeteer = require("puppeteer");

async function generatePdf({ url, margin = {}, format = "A4" }) {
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

  // try/finally garantiza que el navegador siempre se cierre, incluso si la
  // navegación o la generación del PDF fallan (evita procesos huérfanos).
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
    await page.emulateMediaType("screen");

    return await page.pdf({
      format,
      printBackground: true,
      margin,
    });
  } finally {
    await browser.close();
  }
}

module.exports = generatePdf;
