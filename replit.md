# Overview

This is a full-stack web application built with React, Express, and TypeScript that features a 3D interactive grid-based game. The application uses React Three Fiber for 3D rendering and includes a PostgreSQL database integration via Drizzle ORM. The primary interface is a water polo shooting game with 3D graphics, physics simulation, and interactive gameplay mechanics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using a modern React stack with 3D capabilities:

- **Framework**: React 18+ with TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized production builds
- **3D Rendering**: React Three Fiber (@react-three/fiber) for declarative Three.js rendering
  - Additional libraries: @react-three/drei for 3D helpers and @react-three/postprocessing for visual effects
  - GLSL shader support via vite-plugin-glsl
- **UI Components**: Radix UI primitives with custom styling
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: Zustand stores (based on file structure, e.g., useWaterPolo, useGridGame)
- **Data Fetching**: TanStack Query (React Query) for server state management

The application supports two main game interfaces:
1. A 3D water polo shooting game with physics-based ball trajectory
2. A grid-based strategy game with turn-based mechanics and playback capabilities

**Design Pattern**: Component-based architecture with separation of game logic (stores), rendering (3D components), and UI (2D overlays). The app uses a canvas-first approach with full-screen 3D rendering.

## Backend Architecture

The backend follows a minimal Express.js structure:

- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful routes prefixed with `/api`
- **Storage Layer**: Abstract storage interface pattern with in-memory implementation
  - `IStorage` interface defines CRUD operations
  - `MemStorage` provides runtime data storage
  - Designed for easy replacement with database-backed storage
- **Development**: Vite middleware integration for HMR and SSR during development
- **Production**: Static file serving from compiled assets
- **Build Process**: 
  - Frontend: Vite builds to `dist/public`
  - Backend: esbuild bundles server code to `dist/index.js`

**Design Pattern**: The server uses a storage abstraction layer to decouple business logic from data persistence. Routes are registered separately, making the codebase modular and testable.

## Data Storage

**Database**: PostgreSQL via Neon serverless driver (@neondatabase/serverless)

**ORM**: Drizzle ORM with the following configuration:
- Schema location: `shared/schema.ts`
- Migration output: `./migrations`
- Type-safe schema definitions with Zod validation

**Current Schema**:
- `users` table with id (serial), username (unique text), and password (text)
- Insert validation via `insertUserSchema` (Zod)
- Shared types exported for both frontend and backend use

**Sessions**: Connect-pg-simple for PostgreSQL session storage (dependency present, integration pending)

**Design Rationale**: The shared schema pattern allows type consistency across the full stack. Drizzle was chosen for its lightweight footprint and excellent TypeScript support. The in-memory storage implementation allows development without database setup, while the interface pattern enables seamless migration to PostgreSQL-backed storage.

## External Dependencies

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Replit Infrastructure**: Development and deployment platform with built-in runtime error handling (@replit/vite-plugin-runtime-error-modal)

### Key Libraries
- **3D Graphics**: 
  - three.js (via @react-three/fiber)
  - @react-three/drei (3D helpers and utilities)
  - @react-three/postprocessing (visual effects)
- **UI Framework**: 
  - Radix UI components (dialogs, dropdowns, menus, etc.)
  - Tailwind CSS for styling
  - class-variance-authority for component variants
- **State & Data**:
  - @tanstack/react-query for async state
  - Zustand for client-side state (implied by store patterns)
  - Drizzle ORM for database operations
  - Zod for schema validation
- **Development**:
  - TypeScript for type safety
  - tsx for running TypeScript in development
  - esbuild for production bundling

### Asset Dependencies
The application supports various asset types including GLTF/GLB 3D models, audio files (MP3, OGG, WAV), and texture images for the 3D environment.