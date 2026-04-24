const db = require("../db/database");

// Valid status flow
const STATUS_FLOW = ["SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "ACCEPTED", "REJECTED"];
const FINAL_STATUSES = ["ACCEPTED", "REJECTED"];

/**
 * POST /api/brands
 * Create a new brand application
 */
const createBrand = (req, res) => {
  const { brand_name, founder_name, category, monthly_revenue = 0, website = null } = req.body;

  // Validation
  const errors = [];
  if (!brand_name || brand_name.trim() === "") errors.push("brand_name is required");
  if (!founder_name || founder_name.trim() === "") errors.push("founder_name is required");
  if (!category || category.trim() === "") errors.push("category is required");
  if (monthly_revenue < 0) errors.push("monthly_revenue must be >= 0");

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO brands (brand_name, founder_name, category, monthly_revenue, website)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      brand_name.trim(),
      founder_name.trim(),
      category.trim(),
      monthly_revenue,
      website
    );
    const brand = db.prepare("SELECT * FROM brands WHERE id = ?").get(result.lastInsertRowid);
    return res.status(201).json(brand);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

/**
 * GET /api/brands
 * Get all brands with optional filters: status, category
 */
const getBrands = (req, res) => {
  const { status, category } = req.query;

  let query = "SELECT * FROM brands WHERE 1=1";
  const params = [];

  if (status) {
    query += " AND status = ?";
    params.push(status.toUpperCase());
  }
  if (category) {
    query += " AND category LIKE ?";
    params.push(`%${category}%`);
  }

  query += " ORDER BY created_at DESC";

  try {
    const brands = db.prepare(query).all(...params);
    return res.json(brands);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

/**
 * GET /api/brands/summary
 * Dashboard summary counts
 */
const getSummary = (req, res) => {
  try {
    const row = db.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'SUBMITTED'    THEN 1 ELSE 0 END) AS submitted,
        SUM(CASE WHEN status = 'UNDER_REVIEW' THEN 1 ELSE 0 END) AS under_review,
        SUM(CASE WHEN status = 'SHORTLISTED'  THEN 1 ELSE 0 END) AS shortlisted,
        SUM(CASE WHEN status = 'ACCEPTED'     THEN 1 ELSE 0 END) AS accepted,
        SUM(CASE WHEN status = 'REJECTED'     THEN 1 ELSE 0 END) AS rejected
      FROM brands
    `).get();
    return res.json(row);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

/**
 * GET /api/brands/:id
 * Get a single brand with its notes
 */
const getBrandById = (req, res) => {
  const { id } = req.params;

  try {
    const brand = db.prepare("SELECT * FROM brands WHERE id = ?").get(id);
    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }
    const notes = db.prepare("SELECT * FROM notes WHERE brand_id = ? ORDER BY created_at DESC").all(id);
    return res.json({ ...brand, notes });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

/**
 * PATCH /api/brands/:id/status
 * Update brand status with flow validation
 */
const updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "status is required" });
  }

  const newStatus = status.toUpperCase();

  if (!STATUS_FLOW.includes(newStatus)) {
    return res.status(400).json({
      error: "Invalid status",
      allowed: STATUS_FLOW,
    });
  }

  try {
    const brand = db.prepare("SELECT * FROM brands WHERE id = ?").get(id);
    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }

    const currentStatus = brand.status;

    // Final statuses cannot be changed
    if (FINAL_STATUSES.includes(currentStatus)) {
      return res.status(400).json({
        error: `Invalid status transition: brand is already in final state '${currentStatus}'`,
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(currentStatus);
    const newIndex = STATUS_FLOW.indexOf(newStatus);

    // Handle REJECTED: only allowed from SUBMITTED, UNDER_REVIEW, SHORTLISTED
    if (newStatus === "REJECTED") {
      if (currentIndex >= STATUS_FLOW.indexOf("ACCEPTED")) {
        return res.status(400).json({ error: "Invalid status transition" });
      }
      // REJECTED is allowed from any non-final status
    } else {
      // Must move exactly one step forward (no skipping, no going back)
      if (newIndex !== currentIndex + 1) {
        return res.status(400).json({
          error: `Invalid status transition: cannot move from '${currentStatus}' to '${newStatus}'`,
        });
      }
    }

    db.prepare("UPDATE brands SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
      newStatus,
      id
    );

    const updated = db.prepare("SELECT * FROM brands WHERE id = ?").get(id);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", message: err.message });
  }
};

module.exports = { createBrand, getBrands, getBrandById, updateStatus, getSummary };
