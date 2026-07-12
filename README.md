# Leader Web App (E-Commerce Platform)

An end-to-end full-stack e-commerce web application built using the MERN stack (MongoDB, Express.js, React, Node.js). This platform provides a seamless shopping experience with a robust frontend for customers, a dedicated admin panel for store management, and a secure backend API.

## 🚀 Features

- **Customer Storefront (Frontend):** 
  - Browse products with dynamic search and filtering.
  - Interactive shopping cart and secure checkout process.
  - View order history and track order status.
  - User authentication and authorization (JWT based).
  - Toast notifications for real-time feedback.

- **Admin Dashboard (Admin):**
  - Add, update, and remove products.
  - View all customer orders and update delivery statuses (Order Placed, Shipped, Delivered, etc.).
  - Secure admin authentication.

- **Robust Backend (API):**
  - RESTful API architecture built with Node.js and Express.
  - MongoDB integration via Mongoose for data persistence.
  - Secure routing with token-based authentication middleware.
  - Handling of cart logic, user accounts, and order processing.

## 🛠️ Technology Stack

- **Frontend:** React, React Router DOM, Context API, Axios, Tailwind CSS (or standard CSS), Vite.
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (JWT) for Authentication.
- **Admin Panel:** React, Axios, React Router.

## 📁 Project Structure

```text
Leader Web App/
├── frontend/       # Customer-facing React application
├── backend/        # Express REST API & Database models
└── admin/          # Admin dashboard React application
```

## ⚙️ Installation & Setup

To run this project locally, follow these steps:

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd "Leader Web App"
```

### 2. Set up the Backend
```bash
cd backend
npm install
```
- Create a `.env` file in the `backend` directory and add your environment variables (e.g., `MONGO_URI`, `JWT_SECRET`, `PORT`).
- Start the backend server:
```bash
npm run dev
```

### 3. Set up the Frontend
```bash
cd ../frontend
npm install
```
- Create a `.env` file in the `frontend` directory with your backend URL:
  `VITE_BACKEND_URL=http://localhost:your_backend_port`
- Start the frontend development server:
```bash
npm run dev
```

### 4. Set up the Admin Panel
```bash
cd ../admin
npm install
```
- Create a `.env` file in the `admin` directory with your backend URL.
- Start the admin development server:
```bash
npm run dev
```

## 📝 Usage
- **Customers** can navigate to the frontend URL to sign up, add items to their cart, and place Cash on Delivery (COD) orders.
- **Store Owners** can log in through the admin panel to update order statuses and manage inventory.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
