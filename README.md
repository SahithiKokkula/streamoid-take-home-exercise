# Product Catalog Management System

**Built for Streamoid Take-Home Exercise** (Backend Intern - Fresher)

---

This is a full-stack web application designed to help manage product catalogs efficiently. You can upload CSV files with product data, and the system validates, stores, and lets you search through your products. I built this using Node.js for the backend and vanilla JavaScript for the frontend to keep things simple and maintainable.

The project follows clean architecture principles with proper separation of concerns - backend and frontend run independently as separate applications.

---

## What This Does

The system helps you manage product inventories by:
- Uploading product data via CSV files
- Automatically validating the data (checking prices, required fields, etc.)
- Storing products in a local database
- Providing a web interface to search and filter products
- Offering REST APIs for programmatic access

I've also added helpful features like downloading failed rows when CSV uploads have errors, so you can fix issues quickly without re-uploading everything.

---

## Project Structure

```
stremoid_assignment/
├── backend/                  # Node.js API server
│   ├── src/
│   │   ├── controllers/      # Business logic
│   │   ├── middleware/       # Error handling
│   │   ├── models/           # Database schema
│   │   ├── routes/           # API endpoints
│   │   ├── utils/            # CSV parser, validators
│   │   └── server.js         # Main entry point
│   ├── uploads/              # Temporary CSV storage
│   ├── database.sqlite       # SQLite database
│   └── package.json
│
├── frontend/                 # Web interface
│   ├── public/
│   │   ├── index.html        # Main UI
│   │   ├── app.js            # Frontend logic
│   │   └── styles.css        # Styling
│   ├── server.js             # Static file server
│   └── package.json
│
├── API_DOCUMENTATION.md      # Complete API reference
├── QUICK_START.md            # 3-minute setup guide
└── README.md                 # This file
```

---

## Getting Started

### Prerequisites

You'll need Node.js (version 16 or higher) and npm installed on your machine.

### Running the Application

**Step 1: Start the Backend**

Open your terminal and run:

```bash
cd backend
npm install
npm start
```

The backend server will start on `http://localhost:8000`

**Step 2: Start the Frontend**

Open a new terminal window and run:

```bash
cd frontend
npm install
npm start
```

The frontend will be available at `http://localhost:3000`

**Step 3: Open in Browser**

Navigate to `http://localhost:3000` and you should see the product management interface.

---

## How to Use

1. **Upload Products**: Click "Choose File" and select a CSV with your product data
2. **View Products**: All uploaded products appear in the table below
3. **Search**: Use the search bar to filter by name or SKU
4. **Filter**: Narrow down by brand, color, or price range
5. **Error Handling**: If the CSV has invalid rows, you'll see detailed errors and can download a CSV with just the failed rows

### Sample CSV Format

```csv
sku,name,brand,color,size,mrp,price,quantity
TSHIRT-001,Cotton T-Shirt,BrandX,Red,M,799,499,50
JEANS-002,Slim Fit Jeans,BrandY,Blue,32,2999,1999,30
```

The system accepts various column names (like `product_code` for `sku`, `product_name` for `name`, etc.) to make it flexible with different CSV formats.

---

## Key Features

**CSV Upload & Validation**
- Accepts files up to 5MB
- Maps different column name variations automatically
- Validates required fields and data integrity
- Shows exactly which rows failed and why

**Product Management**
- View all products with pagination
- Search by name or SKU
- Filter by brand, color, price range
- Individual product lookup by SKU

**Error Handling**
- Detailed validation messages
- Download CSV with only failed rows
- Persistent error messages (won't auto-hide)
- Full row data shown in errors

**REST API**
- Clean RESTful endpoints
- Proper status codes
- JSON responses
- Health check endpoint

---

## API Endpoints

Base URL: `http://localhost:8000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Check if API is running |
| POST | `/upload` | Upload CSV file |
| GET | `/products` | List all products (paginated) |
| GET | `/products/search` | Search/filter products |
| GET | `/products/:sku` | Get single product by SKU |

For detailed API documentation with request/response examples, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

---

## Docker Deployment

If you prefer using Docker:

```bash
docker-compose up --build
```

This will start both backend (port 8000) and frontend (port 3000) in containers.

---

## Tech Stack

**Backend:**
- Node.js with Express.js framework
- SQLite database with Sequelize ORM
- Multer for file uploads
- csv-parser for CSV processing
- Joi for validation
- Jest + Supertest for testing

**Frontend:**
- Vanilla JavaScript (no frameworks)
- HTML5 and CSS3
- Fetch API for HTTP requests
- Express for serving static files

**Why These Choices:**
- SQLite: Simple setup, no external database needed
- Sequelize: Clean ORM with good migration support
- Vanilla JS: No build step needed, easy to understand
- Express: Industry standard, well-documented

---

## Tech Stack

**Backend:** Node.js, Express.js, SQLite, Sequelize  

**Frontend:** HTML5, CSS3, JavaScript  - **CSV Upload** - Upload product catalogs with validation

**DevOps:** Docker, Docker Compose- **Product Management** - View, search, and filter products


## Features

### CSV Upload & Processing
- Upload product catalogs via CSV files
- Flexible column name mapping
- Row-by-row validation
- Detailed error reporting
- Duplicate SKU detection

### Data Validation
- **Business Rules**:
  - price ≤ mrp
  - quantity ≥ 0
  - SKU uniqueness
- **Field Validation**:
  - Required fields check
  - Type validation
  - Length constraints

### Search & Filtering
- Filter by brand (case-insensitive)
- Filter by color (case-insensitive)
- Filter by price range
- Combined filters support
- Pagination on filtered results

---

## 📝 CSV File Format

```csv
sku,name,brand,color,size,mrp,price,quantity
TSHIRT-RED-001,Classic Cotton T-Shirt,StreamThreads,Red,M,799,499,20
JEANS-BLU-032,Slim Fit Jeans,DenimWorks,Blue,32,1999,1599,15
```

**Required**: sku, name, brand, mrp, price, quantity  
**Optional**: color, size

Sample file: `backend/sample-products.csv`

---