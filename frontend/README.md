# Washify Frontend - React + TypeScript + Tailwind CSS

A modern, scalable car wash booking marketplace built with **Vite**, **React**, **TypeScript**, **TanStack Query**, and **Tailwind CSS**.

## 🎯 Project Overview

Washify is a two-sided marketplace platform that connects car wash customers with service providers. Customers can search, book, and manage car wash reservations, while owners can manage their stations, services, and incoming bookings.

## 📁 Project Structure

```
src/
├── assets/                 # Static assets (images, icons, fonts)
├── components/
│   ├── ui/                # Reusable UI primitives
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   ├── Spinner.tsx
│   │   └── Badge.tsx
│   ├── layout/            # Layout components
│   │   ├── Layout.tsx
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Container.tsx
│   │   └── ProtectedRoute.tsx
├── features/              # Feature modules (organized by business domain)
│   ├── auth/             # Authentication pages & logic
│   ├── stations/         # Station discovery & browsing
│   ├── bookings/         # Booking management
│   ├── profile/          # User profile management
│   └── dashboard/        # Owner dashboard
├── hooks/                 # Custom React hooks
│   ├── useAuth.ts
│   ├── useStations.ts
│   ├── useBookings.ts
│   ├── useDebounce.ts
│   └── useLocalStorage.ts
├── services/              # API client & endpoints
│   ├── api.ts            # Axios instance with JWT interceptors
│   ├── auth.ts           # Auth API calls
│   ├── stations.ts       # Station API calls
│   └── bookings.ts       # Booking API calls
├── types/                 # TypeScript interfaces & enums
│   └── index.ts          # All shared types
├── lib/                   # Utilities & helpers
│   ├── queryClient.ts    # TanStack Query configuration
│   └── validators.ts     # Form validation helpers
├── contexts/              # React Context providers
│   └── AuthContext.tsx
├── routes/                # Route configurations
├── styles/                # Global styles
│   └── index.css         # Tailwind directives
├── pages/                 # Page components
│   ├── Home.tsx
│   ├── Stations.tsx
│   ├── Bookings.tsx
│   └── Profile.tsx
├── App.tsx               # Main App component with routing
├── main.tsx              # Entry point
└── vite-env.d.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- npm v10+

### Installation

1. **Install dependencies:**

```bash
cd frontend
npm install
```

2. **Create environment file:**

```bash
cp .env.example .env.local
```

3. **Configure API endpoint** in `.env.local`:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

### Development

Start the development server:

```bash
npm run dev
```

### Build

```bash
npm run build
```

## 🏗️ Architecture Highlights

### Feature-Based Architecture
Organized by business domains for scalability and maintainability.

### Strict TypeScript
All data structures properly typed—no `any` types.

### JWT Authentication with Auto-Refresh
Automatic token refresh flow with request queuing.

### TanStack Query
Server state management with caching and background refetch.

### Tailwind CSS
Mobile-first responsive design with custom theme colors.

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```
