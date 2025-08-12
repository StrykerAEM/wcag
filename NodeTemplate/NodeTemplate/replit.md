# WCAG 2.1 vs 2.2 Accessibility Compliance Scanner

## Overview

This is a full-stack web application that compares WCAG 2.1 and 2.2 accessibility compliance by scanning websites and identifying new violations introduced in WCAG 2.2. The application consists of a React frontend with shadcn/ui components, an Express.js backend, and includes a standalone CLI tool for command-line accessibility scanning.

The core functionality revolves around automated accessibility testing using axe-core and Puppeteer to perform headless browser automation. The application can scan websites against both WCAG 2.1 and 2.2 standards, compare the results, and generate detailed reports highlighting new accessibility issues specific to WCAG 2.2.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **Component Organization**: Modular component structure with reusable UI components in `/client/src/components/ui/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Module System**: ES modules (type: "module" in package.json)
- **Development**: tsx for TypeScript execution in development
- **Build System**: esbuild for server bundling
- **Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage class)
- **Error Handling**: Centralized error handling middleware with structured error responses

### CLI Tool Architecture
- **Scanner Engine**: Puppeteer for headless browser automation
- **Accessibility Engine**: axe-core for WCAG compliance testing
- **Reporting System**: Custom reporter that generates detailed violation comparisons
- **Utilities**: URL validation, progress indicators, and result formatting
- **Modular Design**: Separated into scanner, reporter, and utility modules for maintainability

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless database adapter for cloud PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Session Storage**: PostgreSQL session store using connect-pg-simple
- **Development Storage**: In-memory storage implementation for local development

### Authentication and Authorization
- **User Schema**: Basic user model with username/password fields
- **Validation**: Zod schema validation for user input
- **Session Management**: Express sessions with PostgreSQL storage backend
- **Security**: Password hashing and secure session configuration

### External Dependencies
- **Accessibility Testing**: axe-core library for WCAG compliance scanning
- **Browser Automation**: Puppeteer for headless Chrome control
- **Database**: Neon serverless PostgreSQL for cloud database hosting
- **UI Components**: Radix UI primitives for accessible component foundation
- **Development Tools**: Replit-specific plugins for development environment integration
- **Build Tools**: Vite for frontend bundling, esbuild for server bundling
- **Styling**: Tailwind CSS for utility-first styling approach

The application is designed with a clear separation of concerns, allowing the CLI tool to operate independently while the web interface provides a more user-friendly experience for accessibility testing and reporting.