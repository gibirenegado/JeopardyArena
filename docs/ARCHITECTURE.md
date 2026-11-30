# Jeopardy Arena — Architecture & System Design

## Overview
Jeopardy Arena follows a client-server architecture where the server acts as the authoritative state manager for live game sessions, timer synchronization, and AI question generation.

## Component Breakdown
1. **Host Dashboard & Creator**: SPA views for managing game templates and editing question boards.
2. **AI Engine (`/api/ai/generate-questions`)**: Server-side wrapper around `@google/genai` (`gemini-4-hydrogen`) enforcing strict JSON schema output for Jeopardy boards.
3. **Multiplayer Session Manager**: Coordinates live game lobbies, PIN verification, player capacity, and role separation between host and players.
4. **Authoritative Buzzer Arbiter**: Manages race-condition-free buzzer ordering and timer states.
5. **Projector View**: Independent presentation view optimized for large displays and projectors.
