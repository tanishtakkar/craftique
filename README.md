# CRAFTIQUE

A digital construction service platform connecting homeowners, builders, and construction professionals.

## Features

- **Homeowner Portal**: Plan residential and renovation projects, request quotes from verified builders, and track progress.
- **Builder Portal**: Manage incoming project requests, evaluate architectural scope, and issue commercial quotations.
- **Professional Studio**: Showcase architectural and structural engineering portfolios, establish service tiers, and consult directly with clients.
- **Multi-Role Authentication**: Dedicated role guards and workflows for Homeowners, Builders, and Professionals.
- **Multi-Page Architecture (MPA)**: Fast, lightweight static and dynamic client-side rendering with Tailwind CSS and modern UI components.

## Project Structure

```
CRAFTIQUE/
├── ui/                     # UI components, React/TS modules & helper utilities
│   ├── src/
│   ├── lib/
│   ├── case-study-flip-stack/
│   └── scroll-tilted-grid/
├── js/                     # Core application JavaScript (data layer, workflows, auth)
│   └── app.js
├── css/                    # Master design system stylesheet
│   └── custom.css
├── homeowner/              # Homeowner portal routes
│   └── index.html
├── builder/                # Builder portal routes
│   └── index.html
├── professional/           # Professional portal routes
│   └── index.html
├── index.html              # Landing page
├── login.html              # Login page
├── signup.html             # Registration page
├── explore.html            # Public / authenticated exploration
├── about.html              # About page
├── vite.config.ts          # Vite build and dev configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Project dependencies and npm scripts
└── netlify.toml            # Netlify deployment configuration
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18+ recommended)
- npm or bun

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Type Checking & Linting

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

The compiled production assets will be output to the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Deployment

This project is configured for deployment on static hosting platforms like **Netlify**, **Vercel**, or **GitHub Pages**.

- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
