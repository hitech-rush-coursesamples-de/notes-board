const express = require("express");
const app = express();
app.use(express.static("public", { index: false }));  // Dateien aus public/ werden bei jeder Anfrage von der Festplatte gelesen
app.use(express.json());

// Weboberfläche des Notizboards: liefert die Seite aus und leitet ihre Anfragen zu den Notizen an die API weiter
const fs = require("fs");

const title = process.env.TITLE;  // Wert der Umgebungsvariable TITLE
const color = process.env.COLOR;  // Farbe der Buttons, zum Beispiel blue oder #2a7ae2
const apiUrl = process.env.API_URL;  // Adresse der API, standardmäßig vom Dockerfile gesetzt

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

// Startseite: Den Titel aus TITLE und die Farbe der Buttons aus COLOR setzt der Server bei jeder Anfrage ein
app.get("/", (req, res) => {
  let html = fs.readFileSync("public/index.html", "utf8");
  html = html.replace(/<h1 id="title">[^<]*<\/h1>/, () => `<h1 id="title">${escapeHtml(title ?? "")}</h1>`);
  if (color) {
    html = html.replace('<style id="color"></style>', () => `<style id="color">button { background: ${escapeHtml(color)}; color: white; }</style>`);
  }
  res.type("html").send(html);
});

// Anfrage an die API; bei einem Fehler eine Zeile ins Log und null
async function callApi(method, pathname, body) {
  try {
    const response = await fetch(apiUrl + pathname, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    if (response.status >= 500) {
      console.error("API request failed: HTTP " + response.status);
      return null;
    }
    return response;
  } catch (err) {
    let cause = err.cause || err;
    if (cause.errors && cause.errors.length) {
      // Node fasst die Ablehnung für einen Namen mit zwei Adressen (IPv6 und IPv4) zu einem Fehler zusammen – wir nehmen IPv4
      cause = cause.errors.find((e) => e.address && !e.address.includes(":")) || cause.errors[0];
    }
    console.error("API request failed: " + (cause.message || cause.code || err.message));
    return null;
  }
}

async function forward(res, response) {
  if (!response) {
    return res.status(502).json({ error: "API unavailable" });
  }
  res.status(response.status).type("json").send(await response.text());
}

app.get("/api/notes", async (req, res) => forward(res, await callApi("GET", "/notes")));
app.post("/api/notes", async (req, res) => forward(res, await callApi("POST", "/notes", { text: req.body?.text })));
// Link auf eine einzelne Notiz, zum Beispiel http://localhost:8080/notes/3
app.get("/notes/:id", async (req, res) => forward(res, await callApi("GET", "/notes/" + encodeURIComponent(req.params.id))));

// docker stop und Ctrl+C in docker compose up – sofort mit Code 0 beenden
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => process.exit(0));

app.listen(80, () => console.log("Weboberfläche des Notizboards läuft"));
