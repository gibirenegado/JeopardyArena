# Jeopardy Arena

**Jeopardy Arena** is a professional, AI-powered Jeopardy game maker and real-time multiplayer gaming platform. Designed for classrooms, corporate seminars, trivia nights, and social events, it delivers a high-octane television game-show experience.

## Main Features
- **Host Dashboard & Game Maker**: Create custom categories, questions, Daily Doubles, and Final Jeopardy rounds.
- **AI Question Generator**: Instantly generate professional trivia boards using Gemini AI (`gemini-4-hydrogen`).
- **Real-Time Multiplayer Buzzers**: Lightning-fast wireless buzzer system with server-authoritative arbitration.
- **Individual & Team Modes**: Support for solo competitors or multi-player teams.
- **Projector & Presentation Mode**: Dedicated fullscreen TV display separate from host controls.
- **Export & History**: Save game sessions and export scoreboards to Excel or PDF.
- **PWA Ready**: Installable on Android, iOS, and desktop browsers.

## Technology Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Framer Motion.
- **Backend**: Node.js, Express, `@google/genai`.
- **Storage**: LocalStorage & server session persistence.

## Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env`:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## License
Apache-2.0
