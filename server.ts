import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("exam_scheduler.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    duration INTEGER NOT NULL,
    students INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS classrooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    capacity INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    exam_days INTEGER NOT NULL DEFAULT 5,
    slots_per_day INTEGER NOT NULL DEFAULT 3,
    slot_duration INTEGER NOT NULL DEFAULT 120,
    start_time TEXT NOT NULL DEFAULT '09:00'
  );

  CREATE TABLE IF NOT EXISTS timetables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data TEXT NOT NULL
  );

  INSERT OR IGNORE INTO config (id, exam_days, slots_per_day, slot_duration, start_time)
  VALUES (1, 5, 3, 120, '09:00');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/subjects", (req, res) => {
    const subjects = db.prepare("SELECT * FROM subjects ORDER BY students DESC").all();
    res.json(subjects);
  });

  app.post("/api/subjects", (req, res) => {
    const { name, code, duration, students } = req.body;
    try {
      const info = db.prepare("INSERT INTO subjects (name, code, duration, students) VALUES (?, ?, ?, ?)").run(name, code, duration, students);
      res.json({ id: info.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/subjects/:id", (req, res) => {
    db.prepare("DELETE FROM subjects WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/classrooms", (req, res) => {
    const rooms = db.prepare("SELECT * FROM classrooms ORDER BY capacity DESC").all();
    res.json(rooms);
  });

  app.post("/api/classrooms", (req, res) => {
    const { name, capacity } = req.body;
    const info = db.prepare("INSERT INTO classrooms (name, capacity) VALUES (?, ?)").run(name, capacity);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/classrooms/:id", (req, res) => {
    db.prepare("DELETE FROM classrooms WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/config", (req, res) => {
    const config = db.prepare("SELECT * FROM config WHERE id = 1").get();
    res.json(config);
  });

  app.post("/api/config", (req, res) => {
    const { exam_days, slots_per_day, slot_duration, start_time } = req.body;
    db.prepare("UPDATE config SET exam_days = ?, slots_per_day = ?, slot_duration = ?, start_time = ? WHERE id = 1")
      .run(exam_days, slots_per_day, slot_duration, start_time);
    res.json({ success: true });
  });

  app.get("/api/timetables", (req, res) => {
    const timetables = db.prepare("SELECT * FROM timetables ORDER BY created_at DESC").all();
    res.json(timetables.map((t: any) => ({ ...t, data: JSON.parse(t.data) })));
  });

  app.post("/api/generate", (req, res) => {
    const subjects: any[] = db.prepare("SELECT * FROM subjects ORDER BY students DESC").all();
    const classrooms: any[] = db.prepare("SELECT * FROM classrooms ORDER BY capacity DESC").all();
    const config: any = db.prepare("SELECT * FROM config WHERE id = 1").get();

    if (subjects.length === 0 || classrooms.length === 0) {
      return res.status(400).json({ error: "Please add subjects and classrooms first." });
    }

    const schedule: any[] = [];
    const occupied: Set<string> = new Set(); // "day-slot-room"
    const conflicts: any[] = [];

    for (const subject of subjects) {
      let scheduled = false;
      
      // Try to find a slot
      outer: for (let day = 1; day <= config.exam_days; day++) {
        for (let slot = 1; slot <= config.slots_per_day; slot++) {
          // Find a room that fits
          for (const room of classrooms) {
            if (room.capacity >= subject.students) {
              const key = `${day}-${slot}-${room.id}`;
              if (!occupied.has(key)) {
                // Check if subject already scheduled in this slot (not needed per rules but good practice)
                // Actually, the rule is "No classroom double-booked".
                // We also need to ensure a subject isn't scheduled twice, which our loop handles.
                
                schedule.push({
                  day,
                  slot,
                  roomName: room.name,
                  roomId: room.id,
                  subjectName: subject.name,
                  subjectCode: subject.code,
                  students: subject.students
                });
                occupied.add(key);
                scheduled = true;
                break outer;
              }
            }
          }
        }
      }

      if (!scheduled) {
        conflicts.push(subject);
      }
    }

    const result = { schedule, conflicts };
    db.prepare("INSERT INTO timetables (data) VALUES (?)").run(JSON.stringify(result));
    res.json(result);
  });

  app.get("/api/stats", (req, res) => {
    const subjects = db.prepare("SELECT COUNT(*) as count FROM subjects").get() as any;
    const classrooms = db.prepare("SELECT COUNT(*) as count FROM classrooms").get() as any;
    const timetables = db.prepare("SELECT COUNT(*) as count FROM timetables").get() as any;
    res.json({
      subjects: subjects.count,
      classrooms: classrooms.count,
      timetables: timetables.count
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
