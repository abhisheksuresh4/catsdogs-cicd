// Simple automated tests (no framework needed)
const assert = require("assert");
const http = require("http");
const server = require("./server");

server.listen(0, async () => {
  const port = server.address().port;
  const get = (p) => new Promise((ok, fail) =>
    http.get({ port, path: p }, (r) => { let b = ""; r.on("data", (c) => (b += c)); r.on("end", () => ok({ s: r.statusCode, b })); }).on("error", fail));
  try {
    const home = await get("/");
    assert.strictEqual(home.s, 200); assert.ok(home.b.includes("Cats vs Dogs"));
    console.log("PASS  GET / returns the home page");
    const health = await get("/health");
    assert.strictEqual(JSON.parse(health.b).status, "ok");
    console.log("PASS  GET /health returns status ok");
    const metrics = await get("/metrics");
    assert.ok(metrics.b.includes("app_requests_total"));
    console.log("PASS  GET /metrics exposes Prometheus metrics");
    console.log("All tests passed");
    server.close();
  } catch (e) { console.error("FAIL", e.message); process.exit(1); }
});
