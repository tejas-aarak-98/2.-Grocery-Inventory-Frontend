# Shared Pantry - Frontend

React 18 + Vite + Tailwind CSS 3 + Axios + React Router 6.

## Run locally
```bash
npm install
cp .env.example .env      # set VITE_API_URL (must end with /api)
npm run dev               # http://localhost:5173
```

## Build
```bash
npm run build             # output in dist/
```

## Structure
```
src/
  api/          axios instance (JWT interceptor) + endpoint helpers
  context/      AuthContext, InventoryContext (shared stock + optimistic +/-), ToastContext
  components/   ProtectedRoute, AppShell (nav), ItemCard, StockGauge, AlertBanner, ItemFormModal ...
  pages/        Login, Register, Dashboard, ShoppingList, Activity, Admin
  utils/        formatting + constants
```
