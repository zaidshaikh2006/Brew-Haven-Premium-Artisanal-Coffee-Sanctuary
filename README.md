# ☕ Roast & Hearth — Artisan Coffee & Kitchen

**Full-Stack MERN Coffee Shop, Table Booking & Admin Management System**  
A complete, production-ready full-stack web application built with **MongoDB, Express, React, and Node.js (MERN)**.  
This repository combines an interactive customer-facing café website with secure user authentication, automatic username generation, duplicate table-booking prevention, matched dish photography, and a role-protected Admin Dashboard.

---

## 📖 About the Repository

The purpose of this repository is to deliver a modern, responsive, database-driven coffee shop and kitchen management platform.  
It demonstrates real-world full-stack architecture: RESTful API design, `bcryptjs` password hashing, `httpOnly` JWT session management, concurrency-safe table scheduling, and full CRUD administration.

---

## 🎯 Objectives

- Build a clean, modern, responsive Coffee Shop & Kitchen interface with React and Tailwind CSS.
- Implement secure customer registration (auto-generated unique username) and login sessions.
- Enforce role-based authorization separating customer pages from the Admin Dashboard.
- Prevent duplicate and overlapping table bookings using backend validation, locking, and database constraints.
- Ensure every food item displays its exact matching dish image across both customer menus and admin management.
- Support complete Admin CRUD operations for menu items, food orders, table reservations, and overview analytics.

---

## 🛠️ Technologies

| Technology | Purpose |
| --- | --- |
| **React 18 + Vite** | Fast, component-based customer & admin UI |
| **Tailwind CSS** | Responsive luxury coffee-shop styling & layouts |
| **React Router** | Client-side routing & protected customer/admin routes |
| **Lucide React** | Crisp UI & password visibility icons |
| **Node.js & Express** | RESTful backend API server & security middleware |
| **MongoDB & Mongoose** | Database modeling, indexing & persistence *(with local JSON fallback)* |
| **bcryptjs & JWT** | Secure password hashing & `httpOnly` cookie sessions |
| **Multer & Helmet** | Safe food image uploads & HTTP security headers |
| **Git & GitHub** | Version control & collaboration |

---

## 📂 Repository Structure

```text
Brew-Haven-Premium-Artisanal-Coffee-Sanctuary/
├── client/                          # React + Vite + Tailwind CSS Frontend
│   ├── public/images/food/          # Verified dish-matched food images
│   ├── src/
│   │   ├── api/client.js            # Credentialed API client
│   │   ├── components/              # Navbar, Hero, Menu, BrewBuilder, Modals, CartDrawer
│   │   ├── context/                 # AuthContext, CartContext, ToastContext
│   │   ├── data/constants.js        # Drink builder options & image presets
│   │   └── pages/                   # Register, Login, MyAccount, AdminDashboard
│   ├── index.html
│   └── package.json
├── server/                          # Node.js + Express + Mongoose Backend
│   ├── config/                      # DB connection & auth/cookie config
│   ├── data/                        # Seed data & concurrency-safe storeAdapter
│   ├── middleware/                  # JWT & role-based authMiddleware
│   ├── models/                      # User, MenuItem, Order, Reservation, Promo, Review
│   ├── routes/                      # auth, menu, orders, reservations, admin, promos
│   ├── .env.example                 # Environment variable template
│   ├── package.json
│   └── server.js                    # Express API entry point
├── package.json                     # Root dev/build/start scripts
├── .gitignore
└── README.md
```

---

## ⚙️ Prerequisites

Before running this project locally, make sure you have:

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local Community Server or MongoDB Atlas free tier — *optional: falls back to local JSON store if offline*)
- **Visual Studio Code** (recommended editor)
- **Git**
- A modern web browser

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/zaidshaikh2006/Brew-Haven-Premium-Artisanal-Coffee-Sanctuary.git
```

### 2. Navigate to the Repository
```bash
cd Brew-Haven-Premium-Artisanal-Coffee-Sanctuary
```

### 3. Open the Project
Open the repository in Visual Studio Code:
```bash
code .
```

### 4. Install Dependencies & Configure Environment
Install root, server, and client packages:
```bash
npm run install:all
```

Create `server/.env` from `server/.env.example` and configure your database, JWT secret, and admin credentials:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/roast_and_hearth
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_secret
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password
```

### 5. Run the Application
Start both the Express backend (`http://localhost:5000`) and React frontend (`http://localhost:5173`):
```bash
npm run dev
```

Or build and run in production mode (`http://localhost:5000`):
```bash
npm run build
npm start
```

---

## 📚 Learning Outcomes & Implemented Features

By exploring and running this project, you can practice and demonstrate:

- Building structured, responsive React interfaces with protected routing.
- Secure user registration with auto-generated usernames and instant session redirect.
- Enforcing login on subsequent browser visits and alerting returning visitors on `/register`.
- Implementing role-based Admin authentication (`httpOnly` cookies + `bcryptjs` verification).
- Preventing overlapping/duplicate table reservations across concurrent requests.
- Connecting Express APIs to MongoDB with full CRUD food management & image uploads.
- Organizing a clean, modular MERN full-stack repository.

---

## 🤝 Contributions

Suggestions, improvements, and pull requests are always welcome:

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature
   ```
3. Make your changes and commit your updates:
   ```bash
   git add .
   git commit -m "Add: feature improvement"
   ```
4. Push and submit a Pull Request:
   ```bash
   git push origin feature/your-feature
   ```

---

## 📌 Repository Information

| Detail | Information |
| --- | --- |
| **Project** | Roast & Hearth — Artisan Coffee & Kitchen |
| **Stack** | MERN (MongoDB, Express, React, Node.js) |
| **Type** | Full-Stack Web Application |
| **Owner / Author** | zaidshaikh2006 |

---

## 👨‍💻 Author

**zaidshaikh2006**  
GitHub: [@zaidshaikh2006](https://github.com/zaidshaikh2006)

> 💻 *Learn. Build. Experiment.*  
> Turning web development concepts into practical full-stack implementations.
