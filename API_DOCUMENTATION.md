# API Documentation

## Product Catalog Management API

This document provides detailed information about the Product Catalog Management API endpoints, request/response formats, and usage examples.

## Base Information

- **Base URL**: `http://localhost:8000`
- **API Version**: v1
- **Content-Type**: `application/json` (except file uploads)
- **Authentication**: None (for this demo)

## Table of Contents

1. [Health Check](#health-check)
2. [File Upload](#file-upload)
3. [Product Management](#product-management)
4. [Search & Filtering](#search--filtering)
5. [Error Responses](#error-responses)
6. [Data Models](#data-models)
7. [Status Codes](#status-codes)

---

## Health Check

### GET /health

Check if the API service is running.

**Request:**
```http
GET /health HTTP/1.1
Host: localhost:8000
```

**Response:**
```json
{
  "status": "OK",
  "message": "Product Catalog API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Status Codes:**
- `200 OK` - Service is running

---

## File Upload

### POST /upload

Upload a CSV file containing product data for processing and storage.

**Request:**
```http
POST /upload HTTP/1.1
Host: localhost:8000
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="file"; filename="products.csv"
Content-Type: text/csv

sku,name,brand,color,size,mrp,price,quantity
TSHIRT-RED-001,Classic Cotton T-Shirt,StreamThreads,Red,M,799,499,20
TSHIRT-BLK-002,Classic Cotton T-Shirt,StreamThreads,Black,L,799,549,12
POLO-GRN-003,Heritage Polo,StreamThreads,Green,XL,1299,999,8
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

**Parameters:**
- `file` (required): CSV file containing product data

**CSV Column Mapping:**
The parser accepts various column name variations:
- `sku`, `product_code`, `item_code` → sku
- `name`, `product_name`, `title` → name
- `brand`, `manufacturer` → brand
- `color`, `colour` → color
- `size` → size
- `mrp`, `max_retail_price`, `list_price` → mrp
- `price`, `selling_price`, `sale_price` → price
- `quantity`, `stock`, `inventory` → quantity

**Validation Rules:**
1. Required fields: `sku`, `name`, `brand`, `mrp`, `price`, `quantity`
2. `price` must be ≤ `mrp`
3. `quantity` must be ≥ 0
4. `sku` must be unique
5. File size limit: 5MB
6. File type: CSV only

**Success Response:**
```json
{
  "stored": 15,
  "failed": [
    {
      "row": 3,
      "data": {
        "sku": "INVALID-SKU",
        "name": "",
        "brand": "TestBrand",
        "mrp": 1000,
        "price": 1200,
        "quantity": -5
      },
      "errors": [
        {
          "field": "name",
          "message": "Name is required",
          "row": 3
        },
        {
          "field": "price",
          "message": "Price must be less than or equal to MRP",
          "row": 3
        },
        {
          "field": "quantity",
          "message": "Quantity must be greater than or equal to 0",
          "row": 3
        }
      ]
    }
  ],
  "duplicates": ["TSHIRT-RED-001"]
}
```

**Error Responses:**
```json
// No file uploaded
{
  "error": "No file uploaded",
  "message": "Please upload a CSV file"
}

// Invalid file type
{
  "error": "Invalid file type",
  "message": "Only CSV files are allowed"
}

// File too large
{
  "error": "File too large",
  "message": "File size cannot exceed 5MB"
}

// Empty file
{
  "error": "Empty file",
  "message": "The uploaded CSV file is empty"
}
```

**Status Codes:**
- `200 OK` - File processed successfully
- `400 Bad Request` - Invalid file or validation errors
- `500 Internal Server Error` - Server processing error

---

## Product Management

### GET /products

Retrieve all products with pagination support.

**Request:**
```http
GET /products?page=1&limit=10 HTTP/1.1
Host: localhost:8000
```

**Query Parameters:**
- `page` (optional): Page number (default: 1, min: 1)
- `limit` (optional): Items per page (default: 10, min: 1, max: 100)

**Response:**
```json
{
  "products": [
    {
      "id": 1,
      "sku": "TSHIRT-RED-001",
      "name": "Classic Cotton T-Shirt",
      "brand": "StreamThreads",
      "color": "Red",
      "size": "M",
      "mrp": 799,
      "price": 499,
      "quantity": 20,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 2,
      "sku": "TSHIRT-BLK-002",
      "name": "Classic Cotton T-Shirt",
      "brand": "StreamThreads",
      "color": "Black",
      "size": "L",
      "mrp": 799,
      "price": 549,
      "quantity": 12,
      "createdAt": "2024-01-15T10:31:00.000Z",
      "updatedAt": "2024-01-15T10:31:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalProducts": 47,
    "hasNext": true,
    "hasPrev": false
  }
}
```

**Status Codes:**
- `200 OK` - Products retrieved successfully
- `500 Internal Server Error` - Database error

### GET /products/{sku}

Retrieve a specific product by its SKU.

**Request:**
```http
GET /products/TSHIRT-RED-001 HTTP/1.1
Host: localhost:8000
```

**Path Parameters:**
- `sku` (required): Unique product identifier

**Success Response:**
```json
{
  "id": 1,
  "sku": "TSHIRT-RED-001",
  "name": "Classic Cotton T-Shirt",
  "brand": "StreamThreads",
  "color": "Red",
  "size": "M",
  "mrp": 799,
  "price": 499,
  "quantity": 20,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Response:**
```json
{
  "error": "Product not found",
  "message": "No product found with SKU: INVALID-SKU"
}
```

**Status Codes:**
- `200 OK` - Product found
- `404 Not Found` - Product not found
- `500 Internal Server Error` - Database error

---

## Search & Filtering

### GET /products/search

Search and filter products based on various criteria.

**Request:**
```http
GET /products/search?brand=StreamThreads&color=Red&minPrice=100&maxPrice=1000&page=1&limit=5 HTTP/1.1
Host: localhost:8000
```

**Query Parameters:**
- `brand` (optional): Filter by brand name (case-insensitive partial match)
- `color` (optional): Filter by color (case-insensitive partial match)
- `minPrice` (optional): Minimum price filter (inclusive)
- `maxPrice` (optional): Maximum price filter (inclusive)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "products": [
    {
      "id": 1,
      "sku": "TSHIRT-RED-001",
      "name": "Classic Cotton T-Shirt",
      "brand": "StreamThreads",
      "color": "Red",
      "size": "M",
      "mrp": 799,
      "price": 499,
      "quantity": 20,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalProducts": 1,
    "hasNext": false,
    "hasPrev": false
  },
  "filters": {
    "brand": "StreamThreads",
    "color": "Red",
    "minPrice": "100",
    "maxPrice": "1000"
  }
}
```

**Search Examples:**

1. **Search by brand:**
   ```
   GET /products/search?brand=StreamThreads
   ```

2. **Search by color:**
   ```
   GET /products/search?color=Blue
   ```

3. **Search by price range:**
   ```
   GET /products/search?minPrice=500&maxPrice=2000
   ```

4. **Combined search:**
   ```
   GET /products/search?brand=BloomWear&color=Pink&maxPrice=2500
   ```

5. **Search with pagination:**
   ```
   GET /products/search?brand=DenimWorks&page=2&limit=5
   ```

**Status Codes:**
- `200 OK` - Search completed successfully
- `400 Bad Request` - Invalid search parameters
- `500 Internal Server Error` - Database error

---

## Error Responses

All error responses follow a consistent format:

```json
{
  "error": "Error Type",
  "message": "Detailed error description"
}
```

### Common Error Types

#### Validation Errors
```json
{
  "error": "Validation error",
  "message": "Price must be less than or equal to MRP"
}
```

#### Not Found Errors
```json
{
  "error": "Product not found",
  "message": "No product found with SKU: INVALID-SKU"
}
```

#### File Upload Errors
```json
{
  "error": "File too large",
  "message": "File size cannot exceed 5MB"
}
```

#### Database Errors
```json
{
  "error": "Duplicate entry",
  "message": "A product with this SKU already exists"
}
```

#### Server Errors
```json
{
  "error": "Internal server error",
  "message": "Something went wrong on the server"
}
```

---

## Data Models

### Product Model

```json
{
  "id": "Integer (auto-increment primary key)",
  "sku": "String (required, unique, 1-100 chars)",
  "name": "String (required, 1-255 chars)",
  "brand": "String (required, 1-100 chars)",
  "color": "String (optional, max 50 chars)",
  "size": "String (optional, max 20 chars)",
  "mrp": "Decimal (required, min: 0)",
  "price": "Decimal (required, min: 0, must be <= mrp)",
  "quantity": "Integer (required, min: 0)",
  "createdAt": "Date (auto-generated)",
  "updatedAt": "Date (auto-updated)"
}
```

### Validation Rules

1. **SKU**: Unique identifier, required, 1-100 characters
2. **Name**: Product name, required, 1-255 characters
3. **Brand**: Brand name, required, 1-100 characters
4. **Color**: Optional, max 50 characters
5. **Size**: Optional, max 20 characters
6. **MRP**: Maximum retail price, required, non-negative number
7. **Price**: Selling price, required, non-negative, must be ≤ MRP
8. **Quantity**: Available stock, required, non-negative integer

### Database Indexes

For optimal performance, the following indexes are created:
- `sku`: Unique index for fast lookups
- `brand`: Index for brand-based filtering
- `color`: Index for color-based filtering
- `price`: Index for price range queries

**SQLite Implementation**: Uses Sequelize ORM with SQLite for efficient data management and automatic table creation.

---

## Status Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request data or parameters |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server processing error |

---

## Postman Collection

Example Postman requests:

### 1. Health Check
```javascript
// GET Health Check
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has status OK", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.status).to.eql("OK");
});
```

### 2. Upload CSV
```javascript
// POST Upload CSV
pm.test("File uploaded successfully", function () {
    pm.response.to.have.status(200);
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property("stored");
    pm.expect(jsonData).to.have.property("failed");
});
```

### 3. Get Products
```javascript
// GET Products
pm.test("Products retrieved", function () {
    pm.response.to.have.status(200);
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property("products");
    pm.expect(jsonData).to.have.property("pagination");
});
```

---

## SDK Examples

### cURL

```bash
# Upload CSV
curl -X POST \
  -F "file=@products.csv" \
  http://localhost:8000/upload

# Get products
curl -X GET \
  "http://localhost:8000/products?page=1&limit=10"

# Search products
curl -X GET \
  "http://localhost:8000/products/search?brand=StreamThreads&minPrice=100&maxPrice=1000"
```

---
