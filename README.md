# expenses-tracker

Personal expenses tracker — mobile-first PWA built with vanilla JS, Vite, and Firebase.

## Features

- Google sign-in (one tap, session persists)
- Quick-add: pick category → amount → optional note → done
- Today's feed with running total
- Monthly view with per-category breakdown chart
- Real-time sync via Firestore (open on phone + desktop simultaneously)
- PWA — installable on mobile home screen, works offline

## Stack

- [Vite](https://vitejs.dev/) — dev server & bundler
- [Firebase](https://firebase.google.com/) — Auth (Google) + Firestore
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) — PWA / offline

## Setup

### 1. Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication → Google** sign-in
4. Create a **Firestore** database (start in production mode)
5. Add this Firestore security rule:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid}/{document=**} {
         allow read, write: if request.auth.uid == uid;
       }
     }
   }
   ```
6. Go to Project Settings → Web app → copy config values

### 2. Environment

```bash
cp .env.example .env
# Fill in your Firebase values
```

### 3. Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build
npm run preview   # preview production build
```

## Firestore structure

```
users/
  {uid}/
    expenses/
      {id}/
        amount      number
        category    string  (food | transport | shopping | entertainment | bills)
        note        string
        created_at  timestamp
```
