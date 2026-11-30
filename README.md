# Notizboard

Übungsprojekt des Docker-Kurses: eine Weboberfläche, eine Node.js-API und eine PostgreSQL-Datenbank. Die drei Services sind in der `compose.yaml` beschrieben und starten mit einem einzigen Befehl.

```text
Start:        docker compose up -d
Oberfläche:   http://localhost:8080
API:          http://localhost:3000
Datenbank:    nach außen nicht offen, nur die API greift darauf zu
```

## Start

`docker compose up -d`

## Einstellungen

Die Services lesen ihre Einstellungen aus Umgebungsvariablen:

- `DATABASE_URL` – API: Adresse der Datenbank, zum Beispiel `postgresql://postgres:password@db:5432/notes`.
- `DB_PASSWORD_FILE` – API: Pfad zur Datei mit dem Datenbankpasswort; falls gesetzt, kommt das Passwort aus der Datei und nicht aus `DATABASE_URL`.
- `PORT` – API: Port im Container, standardmäßig 3000.
- `TITLE` – Oberfläche: Titel über den Notizen; ohne diese Variable gibt es keinen Titel.
- `COLOR` – Oberfläche: Farbe der Buttons, zum Beispiel `blue`; ohne diese Variable haben die Buttons keine Farbe.
- `API_URL` – Oberfläche: Adresse der API, standardmäßig `http://api:3000` (gesetzt in `web/Dockerfile`).

## API-Endpunkte

- `GET /notes` – alle Notizen, JSON: `[{"id":1,"text":"Milch kaufen"}]`.
- `GET /notes/<Nummer>` – eine Notiz; gibt es sie nicht, dann 404.
- `POST /notes` mit JSON `{"text":"…"}` – eine neue Notiz.
