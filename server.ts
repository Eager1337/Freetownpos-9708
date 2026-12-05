import { join } from "node:path";

// This entrypoint is for the hosted build, not the local Windows launcher.
process.env.FREETOWNPOS_HOSTED = "1";
if (process.env.VERCEL && !/^(libsql|https):\/\//.test(process.env.DATABASE_URL ?? "")) {
  throw new Error("Hosted FreetownPOS requires a remote libSQL database.");
}
const { default: app } = await import("./packages/web/src/api/index");
const dir = join(import.meta.dir, "packages/web/dist");
// Only serve files discovered under the compiled frontend directory.
const assets = new Set(Array.from(new Bun.Glob("**/*").scanSync({ cwd: dir, onlyFiles: true, dot: false })));
Bun.serve({
  port: Number(process.env.PORT || 3000),
  fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/api" || path.startsWith("/api/")) return app.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405 });
    const name = path.slice(1);
    if (!assets.has(name) && /\.[^/]+$/.test(path)) return new Response(null, { status: 404 });
    const asset = assets.has(name) ? name : "index.html";
    const file = Bun.file(join(dir, asset));
    return new Response(request.method === "HEAD" ? null : file, { headers: {
      "content-type": file.type || "application/octet-stream",
      "cache-control": asset.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache",
    } });
  },
});
