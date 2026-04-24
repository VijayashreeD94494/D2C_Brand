const validateCreateBrand = (req, res, next) => {
  const { brand_name, founder_name, category, monthly_revenue } = req.body;
  const errors = [];
  if (!brand_name || brand_name.trim() === "") errors.push("brand_name is required");
  if (!founder_name || founder_name.trim() === "") errors.push("founder_name is required");
  if (!category || category.trim() === "") errors.push("category is required");
  if (monthly_revenue !== undefined && (isNaN(monthly_revenue) || Number(monthly_revenue) < 0))
    errors.push("monthly_revenue must be a non-negative number");
  if (errors.length > 0) return res.status(400).json({ error: "Validation failed", details: errors });
  next();
};

const validateNote = (req, res, next) => {
  const { note } = req.body;
  if (!note || note.trim() === "") return res.status(400).json({ error: "note cannot be empty" });
  next();
};

const validateStatus = (req, res, next) => {
  const VALID = ["SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "ACCEPTED", "REJECTED"];
  const { status } = req.body;
  if (!status || !VALID.includes(status))
    return res.status(400).json({ error: "Invalid status. Must be one of: " + VALID.join(", ") });
  next();
};

module.exports = { validateCreateBrand, validateNote, validateStatus };
