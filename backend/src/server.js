const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const productRoutes = require('./routes/productRoutes');
const errorHandler = require('./middleware/errorHandler');
const { initializeDatabase } = require('./models/Product');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Product Catalog API is running',
    timestamp: new Date().toISOString()
  });
});

app.use('/', productRoutes);

app.use(errorHandler);

app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

const startServer = async () => {
  try {
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`Backend: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;