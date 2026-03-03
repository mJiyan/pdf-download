const express = require ("express")
const chromium = require ("playwright")


const app = express();
app.use(express.json());

app.post("/generate-pdf", async (req, res) => {
  try {
    const cvData = req.body;
    const browser = await chromium.launch();
    const page = await browser.newPage();

    await page.addInitScript((cvData) => {
      (window )._PDF_DATA = cvData;
    }, cvData);

    await page.goto("http://localhost:3000/pdf-preview", { waitUntil: "networkidle" });
    await page.waitForSelector("#pdf-content", { state: "attached", timeout: 25000 });

    const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).send("PDF generation failed");
  }
});

app.listen(4000, () => console.log("PDF server running at http://localhost:4000"));