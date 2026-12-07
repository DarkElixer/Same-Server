const express = require("express");
const path = require("path");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config({ path: `./dotenv.config` });
const liveRouter = require("./router/liveRoutes");
const vodRouter = require("./router/vodRoutes");
const authController = require("./controllers/authController");
const app = express();
const isDev = process.env.NODE_ENV === "development";
// Hops of reverse proxy in front of the app (Railway = 1). Set TRUST_PROXY_HOPS=0 when not behind one.
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 1));
// Path only: query strings carry upstream media URLs and search terms.
morgan.token("path", (req) => req.originalUrl.split("?")[0]);
app.use(morgan(":method :path :status :response-time ms"));
app.use(express.json());

app.use(
  cors({
    // Comma-separated CORS_ORIGINS restricts browsers to those origins; unset keeps "*".
    origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim()) : "*",
  })
);

if (isDev) {
  // The UI is served by Vite (HMR) on 5173. Send browser visits here so a
  // stale frontend/dist build is not what shows up during development.
  app.use((req, res, next) => {
    const acceptsHtml = (req.headers.accept || "").includes("text/html");
    const isStream = req.path.includes("/proxy/");
    if (req.method === "GET" && acceptsHtml && !isStream) {
      const host = req.hostname || "localhost";
      return res.redirect(302, `http://${host}:5173${req.originalUrl}`);
    }
    next();
  });
} else {
  // serve frontend as static
  app.use(
    express.static(path.join(__dirname, "frontend/dist"), {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith("sw.js")) {
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          res.setHeader("Content-Type", "application/javascript");
        }
      },
    })
  );
}

// generate token and get profile details to activate the token machanism
app.use("/authenticate", authController.performHandshake);

// get profile details
app.use("/profile", authController.getProfileDetails);

//live route
app.use("/live", liveRouter);

//vod route
app.use("/vod", vodRouter);

if (!isDev) {
  app.get("*", (req, res) => {
    if (
      req.path.endsWith(".js") ||
      req.path.endsWith(".css") ||
      req.path.endsWith(".json") ||
      req.path.endsWith(".webmanifest")
    ) {
      return res.status(404).send("File not found");
    }
    res.sendFile(path.join(__dirname, "frontend/dist", "index.html"));
  });
}
module.exports = app;
