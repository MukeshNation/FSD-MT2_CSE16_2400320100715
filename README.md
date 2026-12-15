# E-Commerce Product & Order Management REST API

FSD Workshop-1 style project. Stack: **Node.js, Express.js, MongoDB, Mongoose**.

## Folder structure

```
ecom-api/
├── config/db.js                  MongoDB connection
├── models/
│   ├── Product.js                product schema
│   ├── Cart.js                   one cart per user, items array
│   └── Order.js                  order with item snapshot + status
├── controllers/
│   ├── productController.js
│   ├── cartController.js
│   └── orderController.js
├── routes/
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── middleware/errorHandler.js    404 + central error handling
├── public/index.html             small demo page (optional)
├── server.js                     app entry point
├── api.http                      ready-to-run requests (VS Code REST Client)
└── package.json
```

## Setup

```bash
npm install
cp .env.example .env      # then set MONGO_URI if needed
npm start
```

Server: `http://localhost:5000`
Demo page: `http://localhost:5000`
Health check: `GET /health`

`.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecom
```

## Module 1: Product Management (6 marks)

Model fields: `productName` (String), `category` (String), `price` (Number),
`stock` (Number), `description` (String), `createdAt` (Date).

| Method | Endpoint | Functionality | Success |
|---|---|---|---|
| POST | `/api/products` | add a new product | 201 |
| GET | `/api/products` | retrieve all products | 200 |
| GET | `/api/products/:id` | retrieve one product | 200 |
| PUT | `/api/products/:id` | update a product | 200 |
| DELETE | `/api/products/:id` | delete a product | 204 |

Validation: `productName` and `category` are mandatory, `price` must be
greater than zero, `stock` cannot be negative. Bad input gives `400`,
unknown id gives `404`, invalid id format gives `400`.

Optional query params on the list route: `?category=Electronics`,
`?search=phone`.

## Module 2: Shopping Cart Management (5 marks)

One cart per `userId`, items stored as `{ product, quantity }`.

| Method | Endpoint | Functionality |
|---|---|---|
| POST | `/api/cart/add` | add a product to the cart |
| GET | `/api/cart/:userId` | get the cart with total amount |
| PUT | `/api/cart/update` | change quantity of an item |
| DELETE | `/api/cart/remove/:userId/:productId` | remove one item |
| DELETE | `/api/cart/clear/:userId` | empty the cart |

Adding the same product twice increases its quantity instead of duplicating
the row. Quantity can never exceed available stock.

## Module 3: Order Management

| Method | Endpoint | Functionality |
|---|---|---|
| POST | `/api/orders/place` | turn the cart into an order |
| GET | `/api/orders/:userId` | a user's order history |
| GET | `/api/orders` | all orders (`?status=PLACED`) |
| GET | `/api/orders/id/:id` | one order |
| PUT | `/api/orders/:id/status` | PLACED / SHIPPED / DELIVERED / CANCELLED |
| DELETE | `/api/orders/:id` | delete an order |

Placing an order copies name and price into the order (price history stays
correct), reduces product stock, and empties the cart. Cancelling an order
puts the stock back.

## Response shape

```json
{ "success": true, "message": "Product created", "data": { } }
```

Errors always look like:

```json
{ "success": false, "message": "Price must be greater than zero" }
```
