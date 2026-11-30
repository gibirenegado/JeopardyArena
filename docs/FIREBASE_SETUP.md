# Jeopardy Arena — Firebase Setup Guide

Jeopardy Arena can be integrated with Firebase Firestore and Authentication for cloud data persistence.

## Steps to Provision Firebase
1. Open the AI Studio Firebase integration panel or set up a Firebase project in the Firebase Console.
2. Enable **Firebase Authentication** (Email/Password or Anonymous for players).
3. Enable **Cloud Firestore** for storing saved game templates and game history.
4. Add your Firebase configuration keys to `.env` or Firebase applet config.
5. Deploy security rules (`firestore.rules`) to protect database records.
