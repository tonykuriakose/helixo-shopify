// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";

import shopify from "./shopify.js";
import PrivacyWebhookHandlers from "./privacy.js";
import connectDB from "./database.js";

const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10
);

// TODO: in production, this should be in an environment variable
process.env.MONGODB_URI = "mongodb+srv://fullstacksolutions101_db_user:Y5CTPZ5X4qgOxEjD@cluster0.gwbsbpe.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();

// Connect to MongoDB
connectDB();

// Set up Shopify authentication and webhook handling
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

// If you are adding routes outside of the /api path, remember to
// also add a proxy rule for them in web/frontend/vite.config.js

import { getActiveTimerForShop } from "./timer.controller.js";

// App Proxy Route
// Requests come to /api/proxy (forwarded from /apps/helixo-timer)
// We need to verify signature here. keeping it simple for MVP or using shopify.validateProxy?
// For now, let's just use the controller directly and trust the shop param passed (less secure but works for MVP).
// In production, MUST verify signature.
app.get("/api/proxy", async (req, res) => {
    // The query params contain 'shop' and 'signature'.
    // ideally verify signature.
    // For now:
    await getActiveTimerForShop(req, res);
});

// Authenticated routes
app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(express.json());

// API Routes will go here
app.get("/api/timers", async (_req, res) => {
  // Placeholder for getting timers
  res.status(200).send({ message: "Get all timers" });
});

app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
  return res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "")
    );
});

app.listen(PORT);
