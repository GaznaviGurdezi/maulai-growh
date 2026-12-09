import "dotenv/config";
import fs from "fs";
import express from "express";
import http from "http";
import path from "path";
import { createApiApp } from "./server/apiApp";
import {
  injectSeoIntoHtml,
  normalizePathname,
  ROUTE_SEO_MAP,
} from "./src/seo/seoConfig";

async function startServer() {
  const { app, close } = createApiApp();
  app.set("trust proxy", 1);
  const PORT = Number(process.env.PORT) || 3000;

  // Serve favicon.ico, robots.txt, and sitemap.xml with explicit MIME types and crawl-friendly headers
  const publicDir = path.join(process.cwd(), "public");
  app.get("/favicon.ico", (_req, res) => {
    const faviconPath = path.join(publicDir, "favicon.ico");
    if (fs.existsSync(faviconPath)) {
      res.setHeader("Content-Type", "image/x-icon");
      res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
      return res.sendFile(faviconPath);
    }
    return res.status(404).end();
  });

  app.get("/robots.txt", (_req, res) => {
    const robotsPath = path.join(publicDir, "robots.txt");
    if (fs.existsSync(robotsPath)) {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=3600");
      return res.sendFile(robotsPath);
    }
    return res.status(404).end();
  });

  app.get("/sitemap.xml", (_req, res) => {
    const sitemapPath = path.join(publicDir, "sitemap.xml");
    if (fs.existsSync(sitemapPath)) {
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=3600");
      return res.sendFile(sitemapPath);
    }
    return res.status(404).end();
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const viteReady = (async () => {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
        },
        appType: "spa",
      });
      return vite.middlewares;
    })();

    viteReady.catch((err) => {
      console.error("Failed to initialize Vite dev middleware:", err);
    });

    app.use(async (req, res, next) => {
      try {
        const middlewares = await viteReady;
        middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    const indexHtmlPath = path.join(distPath, "index.html");
    const notFoundHtmlPath = path.join(distPath, "404.html");

    app.use(
      "/assets",
      express.static(path.join(distPath, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );

    app.use(
      express.static(distPath, {
        index: false,
        maxAge: "7d",
      })
    );

    app.get("*", (req, res) => {
      const normalized = normalizePathname(req.path);
      const isKnownRoute = Boolean(ROUTE_SEO_MAP[normalized]);

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");

      if (
        (normalized === "/shahi-deg-admin" || normalized === "/hussaini-langar-admin") &&
        fs.existsSync(indexHtmlPath)
      ) {
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
        const html = injectSeoIntoHtml(fs.readFileSync(indexHtmlPath, "utf-8"), normalized);
        return res.status(200).send(html);
      }

      if (isKnownRoute) {
        const routeFilePath =
          normalized === "/"
            ? indexHtmlPath
            : path.join(distPath, `${normalized.slice(1)}.html`);
        if (fs.existsSync(routeFilePath)) {
          return res.status(200).sendFile(routeFilePath);
        }
        if (fs.existsSync(indexHtmlPath)) {
          const html = injectSeoIntoHtml(fs.readFileSync(indexHtmlPath, "utf-8"), req.path);
          return res.status(200).send(html);
        }
      }

      if (fs.existsSync(notFoundHtmlPath)) {
        return res.status(404).sendFile(notFoundHtmlPath);
      }
      if (fs.existsSync(indexHtmlPath)) {
        const html = injectSeoIntoHtml(fs.readFileSync(indexHtmlPath, "utf-8"), "/404");
        return res.status(404).send(html);
      }
      return res.status(404).send("Not Found");
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const gracefulShutdown = () => {
    close();
    process.exit(0);
  };
  process.once("SIGTERM", gracefulShutdown);
  process.once("SIGINT", gracefulShutdown);
}

startServer();
