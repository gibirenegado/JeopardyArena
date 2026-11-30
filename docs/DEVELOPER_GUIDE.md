# Jeopardy Arena — Developer Guide

Jeopardy Arena is built with a modern full-stack TypeScript architecture.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Framer Motion / Motion.
- **Backend**: Node.js, Express, `@google/genai` (Gemini API for AI question generation).
- **Storage & State**: In-memory session store with robust client-side React state synchronization and local storage persistence.
- **PWA & Mobile**: Vite PWA plugin, installable web manifest, responsive touch controls.

## Development Setup
1. Clone the repository.
2. Install dependencies: `npm install`
3. Configure environment variables in `.env` based on `.env.example`.
4. Start the development server: `npm run dev`
5. Build for production: `npm run build`
