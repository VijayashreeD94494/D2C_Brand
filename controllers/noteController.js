const db = require("../db/database");

/**
 * POST /api/brands/:id/notes
 * Add a note to a brand
 */
const addNote = (req, res) => {
  const { id } = req.params;
  const { note } = req.body;

  if (!note || note.trim() === "") {
    return res.status(400).json({ error: "note cannot be empty" });
  }

  try {
    const brand = db.prepare("SELECT id FROM brands WHERE id = ?").get(id);
    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }

    const result = db
      .prepare("INSERT INTO notes (brand_id, note) VALUES (?, ?)")
      .run(id, note.trim());

    const created = db.prepare("SELECT * FROM notes WHERE id = ?").get(result.lastInsertRowid);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

/**
 * GET /api/brands/:id/notes
 * Get all notes for a brand
 */
const getNotes = (req, res) => {
  const { id } = req.params;

  try {
    const brand = db.prepare("SELECT id FROM brands WHERE id = ?").get(id);
    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }
    const notes = db
      .prepare("SELECT * FROM notes WHERE brand_id = ? ORDER BY created_at DESC")
      .all(id);
    return res.json(notes);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

module.exports = { addNote, getNotes };
