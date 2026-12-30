const express = require("express");
const { DatabaseSync } = require("node:sqlite");
const app = express();

app.use(express.json()); 
app.use(express.static("public"));

const db = new DatabaseSync("maschinen.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS maschinen (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    stueck INTEGER NOT NULL
  )
`);

const { anzahl } = db.prepare("SELECT COUNT(*) AS anzahl FROM maschinen").get();

if (anzahl === 0) {
    const einfuegen = db.prepare("INSERT INTO maschinen (name, status, stueck) VALUES (?, ?, ?)");
    einfuegen.run("Presse", "online", 120);
    einfuegen.run("Fräse", "online", 30);
    einfuegen.run("Säge", "online", 80);
}

app.get("/maschinen", (req, res) => {
    const maschinen = db.prepare("SELECT * FROM maschinen").all();
    res.json(maschinen);
});

app.get("/maschinen/:id", (req, res) => {
    const id = Number(req.params.id);
    const maschine = db.prepare("SELECT * FROM maschinen WHERE id = ?").get(id)

    if (!maschine) {
        return res.status(404).json({ fehler: "Maschine nicht gefunden" });
    }

    res.json(maschine);
});

app.get("/stoerungen", (req, res) => {
    const stoerungen = db.prepare("SELECT * FROM maschinen WHERE status = ?").all("offline");

    res.json(stoerungen);
});

app.post("/maschinen", (req, res) => {
    const { name, status, stueck } = req.body;

    if (!name || typeof stueck !== "number" ) {
        return res.status(400).json({ fehler: "name und status fehlerhaft" });
    }

    if (status !== "online" && status !== "offline") {
        return res.status(400).json({ fehler: "online / offline fehlerhaft" });
    }

    const ergebnis = db
        .prepare("INSERT INTO maschinen (name, status, stueck) VALUES (?, ?, ?)")
        .run(name, status, stueck);

    const neue = { id: ergebnis.lastInsertRowid, name, status, stueck };

    res.status(201).json(neue);
});

app.patch("/maschinen/:id", (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (status !== "online" && status !== "offline") {
        return res.status(400).json({ fehler: "status muss online oder offline sein" });
    }

    const ergebnis = db.prepare("UPDATE maschinen SET status = ? WHERE id = ?").run(status, id);

    if (ergebnis.changes === 0) {
        return res.status(404).json({ fehler: "Maschine nicht gefunden" });
    }

    res.json(db.prepare("SELECT * FROM maschinen WHERE id = ?").get(id));
});

app.delete("/maschinen/:id", (req, res) => {
    const id = Number(req.params.id);

    const ergebnis = db.prepare("DELETE FROM maschinen WHERE id = ?").run(id);
    if (ergebnis.changes === 0) {
        return res.status(404).json({ fehler: "Maschine nicht gefunden" });
    }
    res.status(204).end();
});

app.listen(3000, () => {
    console.log("API online auf http://localhost:3000");
});