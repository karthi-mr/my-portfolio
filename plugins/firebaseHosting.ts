import { existsSync, statSync, readFileSync } from "node:fs";
import { join, normalize } from "node:path";
import type { Plugin } from "vite";

type Redirect = { source: string; destination: string; type: number };

/**
 * Makes `vite preview` (and so the browser tests) answer like Firebase Hosting does with our firebase.json:
 * redirects, "/about" -> about.html, "/about/" -> "/about", and 404.html with status 404 for unknown addresses.
 */
export function firebaseHosting(): Plugin {
  return {
    name: "firebase-hosting-preview",
    configurePreviewServer(server) {
      const dist: string = join(server.config.root, server.config.build.outDir);
      const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();
      const redirects: Redirect[] = JSON.parse(readFileSync(join(server.config.root, "firebase.json"), "utf8")).hosting.redirects;

      server.middlewares.use((req, res, next) => {
        const [rawPath, search] = (req.url ?? "/").split(/\?(.*)/s);
        let path: string;
        try {
          path = normalize(decodeURIComponent(rawPath));
        } catch {
          path = "/404"; // not a valid address
        }
        const query: string = search ? `?${search}` : "";

        const redirect: Redirect | undefined = redirects.find(({ source }) => source === path);
        if (redirect) {
          res.writeHead(redirect.type, { Location: redirect.destination + query }).end();
        } else if (path.length > 1 && path.endsWith("/")) {
          res.writeHead(301, { Location: path.replace(/\/+$/, "") + query }).end();
        } else if (isFile(join(dist, path))) {
          next();
        } else {
          const page: string = join(dist, `${path}.html`);
          const found: boolean = isFile(page);
          res.writeHead(found ? 200 : 404, { ...server.config.preview.headers, "Content-Type": "text/html; charset=utf-8" });
          res.end(readFileSync(found ? page : join(dist, "404.html")));
        }
      });
    },
  };
}
