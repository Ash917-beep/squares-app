import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Pool } from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Pool({
  connectionString: process.env.DATABASE_URL
});

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/api/squares") {
    const { rows } = await db.query(
      "SELECT * FROM squares ORDER BY row, col"
    );
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(rows));
  }

  if (req.method === "POST" && req.url === "/api/request-claim") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", async () => {
      const { squareId, name } = JSON.parse(body);
      await db.query(
        "UPDATE squares SET status='pending', claimed_by=$1 WHERE id=$2 AND status='available'",
        [name, squareId]
      );
      res.writeHead(200);
      res.end("OK");
    });
    return;
  }

  // Static files
  const filePath = req.url === "/"
    ? "/public/index.html"
    : req.url;

  const fullPath = path.join(__dirname, filePath);
  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
    } else {
      res.writeHead(200);
      res.end(data);
    }
  });
});

server.listen(3000, () =>
  console.log("Running on http://localhost:3000")
);
