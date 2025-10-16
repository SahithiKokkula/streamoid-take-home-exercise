# Quick Start Guide

Get the Product Catalog Management System running in 3 minutes.

---

## Step 1: Start Backend (Terminal 1)

```bash
cd backend
npm install
npm start
```

## Step 2: Start Frontend (Terminal 2)

Open a **new terminal** window and run:

```bash
cd frontend
npm install
npm start
```
## Step 3: Open Browser

Navigate to: **http://localhost:3000**

You should see the Product Catalog Management interface.

---

## Using the Application

### Upload Products

1. Click **"Choose File"**
2. Select `backend/sample-products.csv`
3. Click **"Upload & Process"**
4. See the success message

### View Products

Click **"Load All Products"** to display all items

### Search & Filter

Enter search criteria:
- **Brand**: StreamThreads
- **Color**: Red
- **Price Range**: 500 - 2000

Click **"Search"**

---

## Testing the Backend API

### Health Check
```bash
curl http://localhost:8000/health
```

### Upload CSV
```bash
curl -X POST -F "file=@backend/sample-products.csv" http://localhost:8000/upload
```

### Get Products
```bash
curl "http://localhost:8000/products?page=1&limit=10"
```

### Search Products
```bash
curl "http://localhost:8000/products/search?brand=StreamThreads"
```

---

## Docker Setup

If you prefer Docker:

```bash
docker-compose up --build
```

Then open: **http://localhost:3000**

---

## Troubleshooting

### Port Already in Use

**Backend (Port 8000):**
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

**Frontend (Port 3000):**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Backend Not Responding

1. Check backend is running: `http://localhost:8000/health`
2. Ensure `npm install` completed successfully
3. Check for errors in the terminal

### Frontend Can't Connect

1. Verify backend is running on port 8000
2. Check `frontend/public/app.js` has correct API URL
3. Clear browser cache and reload

---

## Next Steps

- Read [README.md](README.md) for full documentation
- See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API details

---

That's it! You're ready to go! 🎉
