# HMS - Hub Management System

## Overview

HMS (Hub Management System) is a comprehensive order fulfillment platform designed for quick commerce operations. It integrates warehouse management, order processing, and delivery coordination through a unified web application. The system handles the complete lifecycle from order receipt via Medusa integration through scanning, packing, and dispatch using Pidge's delivery network.

The application features role-based access control for different operational roles (scanners, packers, dispatchers, managers, admins, and customer care), real-time order tracking, bin management for efficient packing, and return processing capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

**Full-Stack TypeScript Architecture**: The system is built as a monorepo with shared TypeScript types and schemas between client and server, ensuring type safety across the entire stack.

**Frontend Architecture**: React-based SPA using Vite for development and building. Implements shadcn/ui component library with Tailwind CSS for consistent Material Design-inspired styling. Uses Wouter for lightweight client-side routing and TanStack Query for server state management with optimistic updates.

**Backend Architecture**: Express.js server with TypeScript, providing RESTful APIs and WebSocket support for real-time features. Implements middleware for logging, error handling, and request processing. Uses session-based authentication through Replit Auth integration.

**Database Layer**: PostgreSQL with Drizzle ORM for type-safe database operations. Implements comprehensive schema for users, orders, order items, bins, returns, and system configurations. Uses Drizzle Kit for database migrations and schema management.

**Authentication & Authorization**: Integrates with Replit's OAuth system for user authentication. Implements role-based access control with six distinct user roles (scanner, packer, dispatcher, manager, admin, cc). Session management using PostgreSQL store with configurable TTL.

**External Service Integration**: 
- Medusa integration for e-commerce order processing via webhooks
- Pidge API integration for logistics and rider assignment
- Label generation service for shipping and return processing

**State Management**: Client-side state managed through TanStack Query for server data, React hooks for component state, and WebSocket connections for real-time updates. Server maintains session state in PostgreSQL.

**Build System**: Uses Vite for frontend building with hot module replacement in development. ESBuild for server-side bundling. Supports both development and production deployment configurations.

## External Dependencies

**Core Framework Dependencies**: React 18 with TypeScript, Express.js server, Vite build system, and Wouter for routing.

**UI Component System**: Radix UI primitives with shadcn/ui component library, Tailwind CSS for styling, Lucide React for icons, and class-variance-authority for component variants.

**Database & ORM**: PostgreSQL database, Drizzle ORM with Neon serverless driver, connect-pg-simple for session storage, and Zod for schema validation.

**State & Data Management**: TanStack React Query for server state, React Hook Form with Hookform resolvers, and date-fns for date manipulation.

**Authentication Service**: Replit OAuth integration with OpenID Connect, Passport.js strategy implementation, and express-session for session management.

**Third-Party APIs**: 
- Medusa API for order management and webhook processing
- Pidge API for delivery logistics and rider coordination
- Neon Database for serverless PostgreSQL hosting

**Development Tools**: Replit development environment with cartographer and runtime error modal plugins, TypeScript compiler, and PostCSS with Autoprefixer.