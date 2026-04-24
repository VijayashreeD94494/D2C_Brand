const express = require("express");
const router = express.Router();
const {
  createBrand,
  getBrands,
  getBrandById,
  updateStatus,
  getSummary,
} = require("../controllers/brandController");
const { addNote, getNotes } = require("../controllers/noteController");

// Summary must be BEFORE /:id to avoid conflict
router.get("/summary", getSummary);

router.get("/", getBrands);
router.post("/", createBrand);
router.get("/:id", getBrandById);
router.patch("/:id/status", updateStatus);

// Notes sub-routes
router.post("/:id/notes", addNote);
router.get("/:id/notes", getNotes);

module.exports = router;
