# Expanse Limited - Inventory Management System

## Overview

This is a multi-station fuel sales and reconciliation platform for Expanse Limited. The system provides centralized inventory tracking, daily sales reporting, expense management, and financial reconciliation across multiple filling stations. It features role-based access control for Station Managers, Accountants, Admins, and CEOs with automated calculations and discrepancy flagging.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: Shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme (Enterprise Blue + Fuel Orange accents)
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for sales and expense visualizations
- **Animations**: Framer Motion for page transitions

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Build Tool**: esbuild for server, Vite for client
- **API Pattern**: REST endpoints defined in shared/routes.ts with Zod schemas

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: shared/schema.ts (shared between client and server)
- **Migrations**: Drizzle Kit with migrations in /migrations folder

### Authentication & Authorization
- **Session Management**: Express-session with memory store (MemoryStore)
- **Authentication**: Passport.js with Local Strategy
- **Password Hashing**: Node.js crypto scrypt
- **Roles**: manager, accountant, admin, ceo (defined as PostgreSQL enum)
- **Role-based routing**: Protected routes check user role for access

### Key Database Tables
- `stations`: Filling station locations
- `users`: System users with role and station assignment
- `products`: Fuel types (PMS, AGO, DPK, LPG, lubricants)
- `daily_reports`: Daily station reports with approval workflow
- `sales`: Individual sale transactions linked to reports
- `expenses`: Operational expenses per report
- `inventory`: Stock levels tracking

### API Structure
Routes are defined declaratively in shared/routes.ts with:
- Path definitions
- HTTP methods
- Input/output Zod schemas
- Shared between frontend hooks and backend handlers

## External Dependencies

### Database
- PostgreSQL (required, connection via DATABASE_URL environment variable)
- connect-pg-simple for session storage (available but currently using MemoryStore)

### Key npm Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `express-session` / `passport` / `passport-local`: Authentication
- `@tanstack/react-query`: Client-side data fetching
- `zod` / `drizzle-zod`: Schema validation
- `recharts`: Data visualization
- `framer-motion`: Animations
- `date-fns`: Date formatting
- `xlsx`: Excel export capability (listed in build allowlist)

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key (defaults to hardcoded value in development)

### Replit-Specific Integrations
- `@replit/vite-plugin-runtime-error-modal`: Error overlay
- `@replit/vite-plugin-cartographer`: Development tooling
- `@replit/vite-plugin-dev-banner`: Development banner