# Smart Canteen — Zero-Queue Campus Pre-Order & Kitchen System

**Live Demo:** [https://smart-canteen-peach.vercel.app/](https://smart-canteen-peach.vercel.app/)

A full-stack campus dining platform built with **React 18**, **Vite**, **Recharts**, and **Spring Boot 3 / Spring Data JPA**. Designed to eliminate peak-hour cafeteria queues with scheduled pickup slots, custom kitchen notes, live order tracking, a real-time Kitchen Display System (KDS), and dynamic server-computed admin analytics.

---

## Key Features

### Student Ordering Experience
- **Interactive Menu Catalog**: Search dishes, filter by category (`MEALS`, `SNACKS`, `BEVERAGES`, `DESSERTS`) and dietary tag (`Veg`, `Vegan`, `Non-Veg`), and sort by Chef's Picks, Price, or Fastest Prep.
- **Smart Tray & Kitchen Notes**: Inline `− qty +` steppers, pickup time slot selection, estimated preparation time calculation, and optional **Special Kitchen Instructions** (e.g., *"Less spicy"*, *"No ice"*).
- **Live Order Tracker**: Active vs. Past order tabs, 3-stage visual stepper (`Ordered` → `On the Stove` → `Ready for Pickup`), ability to **cancel newly placed (`NEW`) orders**, and **1-click Reorder** from order history.
- **1-Click Demo Login & Registration**: Create new student accounts (`POST /api/auth/register`) or jump straight in using quick demo role pills.

### Kitchen Display System (KDS)
- **3-Column Live Kanban Board**: `New Orders` → `On the Stove` → `Ready for Pickup` with auto-sync polling toggle and manual refresh.
- **Chef-Friendly Tickets**: Displays ticket age (`Xm ago`), pickup slot, customer name, and highlighted special kitchen instructions.
- **Enforced Order State Machine**: Server-validated status transitions prevent illegal jumps or cancelling orders after cooking starts.

### Admin Analytics & Menu Studio
- **Live Server-Computed Analytics**: Real-time KPIs (`Orders Today`, `Live Kitchen Queue`, `Revenue` excluding cancelled orders, and `Avg Prep Time`), pickup-slot demand bar chart, status mix donut chart, and a **Top Ordered Dishes** leaderboard.
- **Add / Edit Dish Modal with Live Preview**: Interactive modal ([AddItemModal.jsx](frontend/src/components/admin/AddItemModal.jsx)) to create or edit dishes with emoji picker, dietary tag, prep time, calories, popular badge, and a real-time student card preview.
- **Instant Catalog Control**: 1-click In-Stock / Sold-Out toggle (`PATCH /api/menu/{id}/toggle`) and inline delete confirmation.

### Security & Offline Resilience
- **Stateless JWT & BCrypt**: 256-bit HMAC-SHA256 JWT tokens, BCrypt password hashing, and role-based access control (`STUDENT`, `STAFF`, `ADMIN`).
- **Server-Side Integrity**: Order totals, prep times, and stock availability are validated strictly on the backend.
- **RFC 7807 Error Handling**: Unified `ProblemDetail` JSON responses via `GlobalExceptionHandler` with no stack trace leaks.
- **Smart Offline Demo Fallback**: If the Spring Boot API is not running, the frontend automatically falls back to `localStorage`-backed demo mode (`sc_*` keys) on network errors while still surfacing real `4xx` validation/auth errors when connected.

---

## Project Structure

```text
smart-canteen/
├── .github/workflows/ci.yml        # Automated frontend build + backend Maven test CI
├── .env.example                    # Environment template for backend & frontend
├── .gitignore
├── netlify.toml                    # Netlify build, SPA redirects & security headers
├── README.md
├── docs/
│   ├── API_SPEC.md                 # Full REST endpoint reference
│   └── SAMPLE_DATA.md              # Demo accounts & seeded catalog overview
├── backend/
│   ├── pom.xml                     # Spring Boot 3.4.2, Java 17, JPA, Security, JJWT
│   └── src/
│       ├── main/
│       │   ├── java/com/smartcanteen/
│       │   │   ├── SmartCanteenApplication.java
│       │   │   ├── api/            # AuthController, MenuController, OrderController, AdminController, HealthController
│       │   │   ├── config/         # SecurityConfig (JWT + CORS), SeedData
│       │   │   ├── domain/         # User, MenuItem, Order JPA entities
│       │   │   ├── dto/            # Validated Java record DTOs
│       │   │   ├── exception/      # ApiException & RFC 7807 GlobalExceptionHandler
│       │   │   ├── repo/           # Spring Data JPA repositories
│       │   │   └── service/        # AuthService, MenuService, OrderService, AdminService
│       │   └── resources/application.yml
│       └── test/java/com/smartcanteen/SmartCanteenApiTests.java
└── frontend/
    ├── index.html
    ├── package.json                # React 18, Vite 5, Recharts 2
    ├── vite.config.js
    ├── VERCEL_IMPORT.md
    ├── public/                     # _redirects, robots.txt
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── context/                # AuthContext, CartContext, ToastContext
        ├── services/               # api.js (with offline fallback), mockData.js
        ├── components/
        │   ├── admin/              # AdminDashboard, AddItemModal
        │   ├── auth/               # AuthPage
        │   ├── cart/               # CartDrawer
        │   ├── common/             # Modal, ToastContainer
        │   ├── kitchen/            # KitchenBoard
        │   ├── layout/             # Navbar
        │   ├── menu/               # HeroBanner, CategoryFilters, FoodCard, MenuGrid
        │   └── orders/             # OrderTracker
        └── styles/                 # index.css, animations.css
```

---

## Running Locally

### 1. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open <http://localhost:5173>.

### 2. Backend (Spring Boot 3)
Prerequisites: **Java 17+** and **Maven** (`brew install maven` on macOS).

```bash
cd backend
mvn test
mvn spring-boot:run -Dspring-boot.run.profiles=local
```
The local H2 profile runs on port `8080` and exposes the H2 console at <http://localhost:8080/h2-console> (`jdbc:h2:mem:canteen`, user `sa`, blank password).

For MySQL, create a database named `smart_canteen`, set `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD`, and run:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

---

## Demo Accounts

| Role | Email | Password | Capabilities |
|---|---|---|---|
| **Student** | `student@campus.test` | `password` | Browse menu, pre-order, add kitchen notes, track/cancel/reorder |
| **Kitchen Staff** | `staff@campus.test` | `password` | Menu + live Kitchen Display System (KDS) Kanban queue |
| **Admin** | `admin@campus.test` | `password` | Everything + live Analytics, Top Sellers & Menu Catalog Manager |

---

## Deployment
- **Vercel**: Import the repo and set Root Directory to `frontend` (see [VERCEL_IMPORT.md](frontend/VERCEL_IMPORT.md)).
- **Netlify**: Ready out-of-the-box via [netlify.toml](netlify.toml) and [frontend/public/_redirects](frontend/public/_redirects).
- Set `VITE_API_URL` to your deployed Spring Boot `/api` URL when connecting a live backend.
