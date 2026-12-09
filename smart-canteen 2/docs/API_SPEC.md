# Smart Canteen API Specification

All endpoints are prefixed with `/api`. Protected requests use `Authorization: Bearer <JWT>`. Errors follow RFC 7807 `ProblemDetail` JSON.

## Health
- `GET /api/health` — Public health status.

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Public; accepts `{ name, email, password }`, creates a `STUDENT` account, and returns `201 Created` with `{ token, user }`.
- `POST /api/auth/login` — Public; accepts `{ email, password }` and returns `{ token, user }`.
- `GET /api/auth/me` — Authenticated; returns the current user's summary.

## Menu (`/api/menu`)
- `GET /api/menu` — Public; returns all menu items ordered by featured status and ID.
- `GET /api/menu/{id}` — Public; returns a single menu item.
- `POST /api/menu` — `ADMIN`; creates a validated dish (`name`, `category`, `description`, `emoji`, `price`, `available`, `dietaryTag`, `prepTimeMinutes`, `featured`, `calories`).
- `PUT /api/menu/{id}` — `ADMIN`; updates a dish.
- `PATCH /api/menu/{id}/toggle` — `ADMIN`; toggles `available` (`In Stock` / `Sold Out`).
- `DELETE /api/menu/{id}` — `ADMIN`; deletes a dish.

## Orders (`/api/orders`)
- `POST /api/orders` — Authenticated; accepts `{ pickupSlot, specialInstructions, items: [{ menuItemId, quantity }] }`. Validates dish availability and computes `total` and `estimatedPrepMinutes` server-side.
- `GET /api/orders/my` — Authenticated; returns current customer's orders (newest first).
- `PATCH /api/orders/{id}/cancel` — Authenticated; cancels the customer's own order while status is `NEW`.
- `GET /api/orders/kitchen` — `STAFF` or `ADMIN`; returns active kitchen queue (`NEW`, `ON_STOVE`, `READY`).
- `GET /api/orders/all` — `ADMIN`; returns all orders.
- `PATCH /api/orders/{id}/status` — `STAFF` or `ADMIN`; enforces valid state transitions (`NEW` → `ON_STOVE` → `READY` → `PICKED_UP`, or `CANCELLED` before pickup).

## Admin Analytics (`/api/admin`)
- `GET /api/admin/analytics` — `ADMIN`; returns `ordersToday`, `liveQueueCount`, `totalRevenue`, `avgPrepTimeMinutes`, `statuses`, `peakHours`, and `topItems`.
