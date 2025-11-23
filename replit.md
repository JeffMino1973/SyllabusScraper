# Australian Curriculum Scraper Web Application

## Overview

This is a comprehensive web-based scraper application designed to extract and display curriculum data from **all Australian state and territory curriculum websites**. The application supports the Australian Curriculum (Federal) as well as state/territory specific curricula from NSW, VIC, QLD, SA, WA, TAS, ACT, and NT. 

Users can access curriculum data in two ways:
1. **Direct URL Input**: Paste any curriculum page URL from supported jurisdictions
2. **Dropdown Selection** (November 2025): Select State/Territory, Subject/KLA, and Year/Stage from dropdowns

The application scrapes content descriptions, achievement standards, and metadata, and allows export in JSON or CSV formats.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript and Vite as the build tool

**UI Component Library**: shadcn/ui (based on Radix UI primitives)
- Rationale: Provides accessible, customizable components with consistent styling
- Uses Tailwind CSS for styling with a custom design system following Material Design principles
- Component variants managed through class-variance-authority (CVA)

**State Management**: 
- TanStack Query (React Query) for server state management
- React Hook Form with Zod validation for form handling
- Rationale: Separates server state from UI state, provides automatic caching and refetching capabilities

**Routing**: Wouter (lightweight routing library)
- Rationale: Minimal routing needs (single main page), so a lightweight solution was chosen over React Router

**Design System**:
- Typography: Inter font family loaded from Google Fonts
- Color scheme: Neutral base colors with HSL-based theming supporting light/dark modes
- Spacing: Consistent Tailwind units (2, 4, 6, 8, 12) for rhythm
- Layout: Responsive grid system with max-width containers

### Backend Architecture

**Runtime**: Node.js with Express.js framework

**Build Tool**: esbuild for production builds, tsx for development

**API Structure**: RESTful endpoints
- POST `/api/scrape` - Accepts either curriculum URL or dropdown selections (jurisdiction + subject + stage), returns scraped data with jurisdiction metadata
- POST `/api/export` - Accepts format (JSON/CSV) and data, returns formatted export
- Rationale: Simple REST API sufficient for stateless scraping operations

**URL Construction Feature** (November 2025):
- Module: `server/url-constructor.ts`
- Converts dropdown selections into valid curriculum page URLs
- Jurisdiction-specific subject mappings handle naming variations
- Slug cleaning removes special characters (parentheses, commas) for URL compatibility
- Supported jurisdictions for dropdown: AC (Australian Curriculum), NSW, VIC, QLD
- Coverage: ~300+ working dropdown combinations
- Limitation: Some NSW secondary stage combinations (7-10 syllabuses) require additional mapping
- Note: Direct URL input remains the most reliable method for all edge cases

**Multi-Jurisdiction Support**:
- Automatic jurisdiction detection from URL domain
- Supports 9 jurisdictions: Australian Curriculum (Federal), NSW, VIC, QLD, SA, WA, TAS, ACT, NT
- Jurisdiction-specific domain validation
- Jurisdiction metadata included in scraped results

**Web Scraping**:
- Cheerio library for HTML parsing
- Axios for HTTP requests
- Multiple selector strategies to handle different HTML structures across jurisdictions
- Rationale: Cheerio provides jQuery-like API for efficient DOM manipulation without browser overhead

**Data Validation**: Zod schemas shared between client and server
- Rationale: Type-safe validation with single source of truth for data structures
- Schemas defined in `/shared/schema.ts` for reuse across frontend and backend

**Curriculum Metadata System** (November 2025):
- Module: `shared/curriculum-metadata.ts`
- Comprehensive subject and stage lists for all 9 jurisdictions
- Jurisdiction-specific naming (NSW stages, VIC levels, QLD years, etc.)
- Used to populate frontend dropdown selectors dynamically
- Provides complete coverage of available curriculum options

**Export Functionality**: 
- Custom export utilities for JSON and CSV formats
- CSV export includes hierarchical data flattening with proper escaping
- JSON export provides formatted output with indentation

### Data Storage Solutions

**Database ORM**: Drizzle ORM configured for PostgreSQL
- Configuration present in `drizzle.config.ts`
- Neon serverless PostgreSQL driver (`@neondatabase/serverless`)
- Schema location: `./shared/schema.ts`
- Migrations directory: `./migrations`
- Rationale: Drizzle provides type-safe database operations with minimal overhead

**Session Management**: 
- connect-pg-simple for PostgreSQL session storage
- Rationale: Persistent sessions across server restarts when needed

**Current Storage Pattern**: In-memory storage via MemStorage class
- No persistent storage of scraped data (on-demand scraping model)
- Storage interface designed for future caching extensions

### Authentication and Authorization

No authentication or authorization mechanisms are currently implemented. The application is designed as a public utility tool for curriculum data extraction.

### Module Resolution and Path Aliases

TypeScript path aliases configured for clean imports:
- `@/*` → `./client/src/*` (frontend components and utilities)
- `@shared/*` → `./shared/*` (shared types and schemas)
- `@assets/*` → `./attached_assets/*` (static assets)

Rationale: Improves code readability and reduces relative path complexity

### Development Workflow

**Development Mode**:
- Vite dev server with HMR for frontend
- tsx for hot-reloading backend
- Runtime error overlay for better debugging experience

**Production Build**:
- Vite builds frontend to `dist/public`
- esbuild bundles backend to `dist/index.js`
- ESM module format throughout

**Code Quality**:
- TypeScript strict mode enabled
- Incremental compilation for faster builds
- Separate tsconfig for client, server, and shared code

## External Dependencies

### Third-Party Services

**Australian Curriculum Websites** (Federal and State/Territory)
- Supported domains include:
  - Australian Curriculum: australiancurriculum.edu.au, v9.australiancurriculum.edu.au
  - NSW: educationstandards.nsw.edu.au, curriculum.nsw.edu.au, syllabus.nesa.nsw.edu.au
  - VIC: victoriancurriculum.vcaa.vic.edu.au, vcaa.vic.edu.au
  - QLD: qcaa.qld.edu.au, australiancurriculum.com.au
  - SA: education.sa.gov.au
  - WA: k10outline.scsa.wa.edu.au, scsa.wa.edu.au
  - TAS: tasc.tas.gov.au, education.tas.gov.au
  - ACT: education.act.gov.au
  - NT: education.nt.gov.au
- Application validates URLs against all supported jurisdictions
- No API key required; uses web scraping with appropriate User-Agent headers

### Key NPM Packages

**Frontend**:
- React 18 with React DOM
- Radix UI primitives (comprehensive set for all UI components)
- TanStack Query for server state management
- React Hook Form + Zod resolver for form validation
- date-fns for date formatting
- Wouter for routing
- Lucide React for icons

**Backend**:
- Express.js for HTTP server
- Cheerio for HTML parsing
- Axios for HTTP client
- Drizzle ORM for database operations

**Shared/Build Tools**:
- Vite with React plugin
- TypeScript compiler
- Tailwind CSS with PostCSS
- esbuild for production backend bundling
- Zod for runtime validation

**Development Dependencies**:
- @replit plugins for Replit-specific functionality (cartographer, dev banner, runtime error modal)
- drizzle-kit for database migrations

### Database

**PostgreSQL** via Neon serverless
- Connection configured through DATABASE_URL environment variable
- Drizzle ORM abstracts database interactions
- Schema migrations managed through drizzle-kit

### Font Resources

**Google Fonts CDN**:
- Inter font family (weights: 300, 400, 500, 600, 700, 800)
- Preconnected for performance optimization