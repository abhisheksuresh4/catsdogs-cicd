// Cats vs Dogs voting web application (no external dependencies)
const http = require("http");
const os = require("os");

const PORT = process.env.PORT || 3000;
const VERSION = process.env.APP_VERSION || "v1";
const APP_TITLE = process.env.APP_TITLE || "Cats vs Dogs";
const THEME = process.env.THEME_COLOR || (VERSION === "v1" ? "#2563eb" : "#16a34a");

const votes = { cats: 0, dogs: 0 };
let requests = 0;

function page() {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${APP_TITLE}</title>
<style>
 body{font-family:Segoe UI,Arial,sans-serif;background:#f4f6fb;text-align:center;margin:0;padding:40px}
 h1{color:${THEME};margin-bottom:4px}
 .card{display:inline-block;background:#fff;border-radius:12px;padding:24px 40px;margin:12px;box-shadow:0 2px 8px #0002}
 button{font-size:20px;padding:10px 26px;border:0;border-radius:8px;background:${THEME};color:#fff;cursor:pointer}
 .meta{color:#555;margin-top:24px;font-size:14px}
 .badge{background:${THEME};color:#fff;border-radius:6px;padding:2px 10px}
</style></head>
<body>
 <h1>&#128049; ${APP_TITLE} &#128054;</h1>
 <p>Vote for your favourite pet - now deployed automatically by the CI/CD pipeline</p>
 <div class="card"><h2>Cats</h2><p style="font-size:28px">${votes.cats}</p>
   <form method="POST" action="/vote/cats"><button>Vote Cats</button></form></div>
 <div class="card"><h2>Dogs</h2><p style="font-size:28px">${votes.dogs}</p>
   <form method="POST" action="/vote/dogs"><button>Vote Dogs</button></form></div>
 <div class="meta">Version: <span class="badge">${VERSION}</span> &nbsp; | &nbsp; Served by pod: <b>${os.hostname()}</b></div>
</body></html>`;
}

const server = http.createServer((req, res) => {
  requests++;
  if (req.method === "POST" && req.url.startsWith("/vote/")) {
    const pet = req.url.split("/")[2];
    if (pet in votes) votes[pet]++;
    res.writeHead(302, { Location: "/" });
    return res.end();
  }
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok", version: VERSION }));
  }
  if (req.url === "/metrics") {
    res.writeHead(200, { "Content-Type": "text/plain; version=0.0.4" });
    return res.end(
      `# HELP app_requests_total Total HTTP requests\n# TYPE app_requests_total counter\napp_requests_total ${requests}\n` +
      `# HELP app_votes_total Votes per pet\n# TYPE app_votes_total counter\n` +
      `app_votes_total{pet="cats"} ${votes.cats}\napp_votes_total{pet="dogs"} ${votes.dogs}\n`
    );
  }
  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(page());
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`${APP_TITLE} ${VERSION} listening on ${PORT}`));
}
module.exports = server;
