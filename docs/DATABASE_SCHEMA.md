# Jeopardy Arena — Database Schema

## Data Models

### 1. User / Host
- `id`: string (UUID)
- `email`: string
- `name`: string
- `createdAt`: ISO timestamp

### 2. Game Template (Saved Game)
- `id`: string
- `hostId`: string
- `title`: string
- `description`: string
- `categories`: Array of Categories
- `createdAt`: ISO timestamp
- `updatedAt`: ISO timestamp

### 3. Category & Question
- `categoryId`: string
- `categoryName`: string
- `questions`: Array of Question objects:
  - `id`: string
  - `value`: number
  - `questionText`: string
  - `answer`: string
  - `explanation`: string
  - `type`: 'Multiple Choice' | 'Identification' | 'True/False' | 'Fill in the Blank'
  - `options`: Array of strings
  - `isDailyDouble`: boolean

### 4. Live Game Session
- `sessionId`: string
- `pin`: string (6-digit)
- `gameId`: string
- `status`: 'lobby' | 'playing' | 'final_jeopardy' | 'ended'
- `players`: Array of Player objects (id, name, score, teamId, connected)
- `teams`: Array of Team objects (id, name, color, score)
- `currentQuestion`: object or null
- `buzzerState`: 'waiting' | 'active' | 'buzzed' | 'locked'
- `activePlayerId`: string or null
- `timer`: number
