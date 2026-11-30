# Jeopardy Arena — Deployment Guide

## Deploying to Firebase Hosting or Cloud Run

1. **Install Firebase CLI**:
   ```bash
   npm install -g firebase-tools
   ```
2. **Login to Firebase**:
   ```bash
   firebase login
   ```
3. **Initialize Hosting**:
   ```bash
   firebase init hosting
   ```
4. **Build the Application**:
   ```bash
   npm run build
   ```
5. **Deploy**:
   ```bash
   firebase deploy
   ```
