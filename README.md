# Inventory Management System

A full-stack inventory management application built with Java, Spring Boot, React and MySQL. Supports product, category and supplier management, stock-in/stock-out operations, transaction history and low-stock alerts.

## Current functionality

- Product create, read, update and delete APIs (frontend currently provides create, list, search and delete).
- Category and supplier creation and listing.
- Stock-in and stock-out operations.
- Prevents stock-out when available quantity is insufficient.
- Records stock transaction history.
- Dashboard statistics and low-stock alerts.

## Requirements

- Java 17 or later
- Maven 3.8+
- MySQL 8+
- Node.js 18+ and npm

## 1. Configure MySQL

Open `backend/src/main/resources/application.properties` and update the following properties with your local MySQL credentials:

```properties
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

The application creates `inventory_db` automatically when it connects, provided the MySQL user has permission to create databases.

## 2. Run the Spring Boot backend

Open a terminal:

```bash
cd backend
mvn spring-boot:run
```

Backend URL: http://localhost:8083

## 3. Run the React frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | List products |
| GET | `/api/products?search=mouse` | Search products |
| GET | `/api/products/{id}` | Get one product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| GET/POST | `/api/categories` | List/create categories |
| GET/POST | `/api/suppliers` | List/create suppliers |
| POST | `/api/stock/in` | Receive stock |
| POST | `/api/stock/out` | Issue stock |
| GET | `/api/stock/history` | View stock history |
| GET | `/api/dashboard` | Dashboard statistics |

### Sample product JSON

```json
{
  "name": "Wireless Keyboard",
  "sku": "KEY-001",
  "description": "USB wireless keyboard",
  "price": 799.00,
  "quantity": 25,
  "minimumStock": 5,
  "category": null,
  "supplier": null
}
```

### Sample stock request JSON

```json
{
  "productId": 1,
  "quantity": 5,
  "remarks": "New shipment received"
}
```

Use the same JSON at `/api/stock/in`. For stock removal, use `/api/stock/out`.




