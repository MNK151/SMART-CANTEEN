# Sample Data

The `local` Spring Boot profile (and the frontend offline demo mode) seeds three BCrypt-protected demo accounts, eight menu dishes across all four categories, and four sample orders across kitchen stages (`PICKED_UP`, `READY`, `ON_STOVE`, `NEW`).

## Demo Accounts

| Email | Name | Password | Role |
| --- | --- | --- | --- |
| `student@campus.test` | Aarav Patel | `password` | `STUDENT` |
| `staff@campus.test` | Chef Rohan | `password` | `STAFF` |
| `admin@campus.test` | Canteen Admin | `password` | `ADMIN` |

## Seeded Dishes
- **Campus Masala Bowl** (`MEALS`, `VEG`, ₹85, 12m, ★ Popular)
- **Paneer Kathi Roll** (`SNACKS`, `VEG`, ₹70, 8m, ★ Popular)
- **Classic Cold Coffee** (`BEVERAGES`, `VEG`, ₹55, 4m)
- **Mango Cheesecake Cup** (`DESSERTS`, `VEG`, ₹95, 5m, ★ Popular)
- **Chilli Garlic Noodles** (`MEALS`, `VEGAN`, ₹90, 11m)
- **Peri-Peri Chicken Wrap** (`SNACKS`, `NON_VEG`, ₹110, 10m, ★ Popular)
- **Mint Masala Lemonade** (`BEVERAGES`, `VEGAN`, ₹35, 3m)
- **Warm Choco Lava Brownie** (`DESSERTS`, `VEG`, ₹75, 6m)

The H2 database is in-memory and resets whenever the backend stops.
