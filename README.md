# D2C Brand Onboarding & Tracking System
### LiveIntuitions Technologies — Node.js Task Submission

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

### 3. Open the App
- **Frontend Dashboard**: http://localhost:3000
- **API Base**: http://localhost:3000/api/brands

---

## 📁 Project Structure

```
d2c-brand-tracker/
├── server.js                 # Entry point
├── package.json
├── database.sqlite           # Auto-created on first run
├── routes/
│   └── brands.js             # All brand + note routes
├── controllers/
│   ├── brandController.js    # Brand CRUD & status logic
│   └── noteController.js     # Notes CRUD
├── models/
│   └── db.js                 # SQLite setup & schema
├── middleware/
│   └── validate.js           # Request validation
└── public/
    └── index.html            # Frontend dashboard
```

---

## 📡 API Reference

### Brands

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/brands` | Create a new brand |
| `GET` | `/api/brands` | List all brands (with filters) |
| `GET` | `/api/brands/summary` | Pipeline stats |
| `GET` | `/api/brands/:id` | Get single brand + notes |
| `PATCH` | `/api/brands/:id/status` | Update brand status |

### Notes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/brands/:id/notes` | Add a note |
| `GET` | `/api/brands/:id/notes` | Get all notes for a brand |

---

## 🔄 Status Flow

```
SUBMITTED → UNDER_REVIEW → SHORTLISTED → ACCEPTED
                                        ↘ REJECTED
```
- Cannot skip steps
- Cannot go backward
- ACCEPTED and REJECTED are final states

---

## 📝 Example API Calls

### Create a Brand
```bash
curl -X POST http://localhost:3000/api/brands \
  -H "Content-Type: application/json" \
  -d '{
    "brand_name": "GlowSkin",
    "founder_name": "Ankit Sharma",
    "category": "Skincare",
    "monthly_revenue": 500000,
    "website": "https://glowskin.com"
  }'
```

### Filter Brands
```bash
curl "http://localhost:3000/api/brands?status=UNDER_REVIEW"
curl "http://localhost:3000/api/brands?category=Fashion"
```

### Update Status
```bash
curl -X PATCH http://localhost:3000/api/brands/1/status \
  -H "Content-Type: application/json" \
  -d '{"status": "UNDER_REVIEW"}'
```

### Add a Note
```bash
curl -X POST http://localhost:3000/api/brands/1/notes \
  -H "Content-Type: application/json" \
  -d '{"note": "Strong Instagram traction. Good fit."}'
```

### Dashboard Summary
```bash
curl http://localhost:3000/api/brands/summary
```

---

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (via `better-sqlite3`)
- **Frontend**: Vanilla HTML/CSS/JS (served by Express)

---

## ✅ Requirements Checklist

- [x] Create Brand API with validation
- [x] Get Brands with status & category filters
- [x] Get Single Brand with notes
- [x] Status transition enforcement (no skipping, no going back, final states)
- [x] Notes system (linked to brand, non-empty)
- [x] Dashboard Summary endpoint
- [x] Proper folder structure (routes/, controllers/, models/, middleware/)
- [x] Frontend dashboard with pipeline view
