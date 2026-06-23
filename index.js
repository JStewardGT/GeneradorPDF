const express = require("express");
const cors = require("cors");
const generatePdf = require("./pdf/generate-pdf");
const { assertSafeUrl } = require("./pdf/validate-url");

const app = express();

const defaultOrigins = [
  "https://mblukin.ivolucion.com",
  "https://lukin.ivolucion.com",
  "https://ivolucion.com",
  "https://lukin.com.co",
];

// Los orígenes permitidos pueden sobreescribirse con la variable de entorno
// ALLOWED_ORIGINS (lista separada por comas).
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : defaultOrigins;

const corsOptions = {
  origin: function (origin, callback) {
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      const err = new Error("Origen no permitido por CORS");
      err.statusCode = 403;
      callback(err);
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

app.post("/generate-pdf", async (req, res) => {
  try {
    const url = await assertSafeUrl(req.body?.url);
    const pdfBuffer = await generatePdf({ url });
    res
      .status(200)
      .set({ "Content-Type": "application/pdf" })
      .end(pdfBuffer);
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).send(error.message);
    }
    console.error("Error al generar el PDF:", error);
    res.status(500).send("Error al generar el PDF");
  }
});

// Manejador de errores final (p. ej. orígenes rechazados por CORS).
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).send(err.message || "Error interno del servidor");
});

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Server is listening on port http://localhost:${PORT}`);
});
