# FactTodo - Professional Todo App with FIFA Online Inspired Gaming UI

**FactTodo** is a full-stack, enterprise-grade TodoList Management System built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Firebase Authentication**, and **Firebase Firestore**. It features a modern, premium **FIFA Online Game Inspired Gaming UI** atmosphere with dark navy panels, neon electric blue accents, metallic card borders, and responsive micro-interactions.

---

## 1. Requirements

- **Node.js**: v20+ recommended
- **NPM** or **Bun** package manager
- **Firebase Project** with Firestore and Authentication enabled

---

## 2. Installation

Clone the repository and install dependencies:

```bash
npm install
```

---

## 3. Firebase Project Setup

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Create a project** (or select an existing project).
3. Register a Web App in your Firebase project.
4. Copy the Firebase configuration parameters (`apiKey`, `authDomain`, `projectId`, etc.).

---

## 4. Firebase Authentication Setup

1. In the Firebase Console, navigate to **Build > Authentication**.
2. Click **Get Started**.
3. Under the **Sign-in method** tab, enable:
   - **Email/Password**
   - **Google**

---

## 5. Google Authentication Setup

1. In the Firebase Console under **Authentication > Sign-in method > Google**:
   - Enable the provider.
   - Configure your Project support email.
2. Under **OAuth consent screen** (in GCP Console):
   - Configure authorized domains (e.g. `localhost`, your deployment domain).
3. Save changes.

---

## 6. Firestore Setup

1. In the Firebase Console, navigate to **Build > Firestore Database**.
2. Click **Create Database**.
3. Select a cloud region closest to your users.
4. Start in **Production mode**.

---

## 7. Firestore Security Rules

Deploy the included `firestore.rules` file to restrict data access so users can only access their own documents:

```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    match /users/{userId} {
      allow read, write: if isOwner(userId);
    }
    match /todos/{todoId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    match /categories/{categoryId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    match /notifications/{notificationId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    match /activityLogs/{logId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## 8. Firestore Indexes

Deploy the composite indexes defined in `firestore.indexes.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "todos",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

---

## 9. Environment Variables

Create `.env.local` based on `.env.example`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

FIREBASE_ADMIN_PROJECT_ID=your_project_id
FIREBASE_ADMIN_CLIENT_EMAIL=your_client_email
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
```

---

## 10. Firebase Emulator Support

`firebase.json` is configured for local development emulators:

```bash
firebase emulators:start
```

---

## 11. Development

Run the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 12. Production Build & Linting

Verify typecheck, linting, and build before deployment:

```bash
npm run lint
npm run build
npm run start
```

---

## 13. Deploy to Google Cloud

### Method A: One-Click Deploy via Google AI Studio
1. In the AI Studio top bar / menu, click **Deploy to Cloud Run**.
2. Select your Google Cloud Project (`gen-lang-client-0020619450` or your desired project).
3. The platform will automatically build the container image and deploy the Next.js service to Google Cloud Run with autoscaling and HTTPS endpoints.

### Method B: Deploy to Google Cloud Run with gcloud CLI
Ensure you have the Google Cloud SDK (`gcloud`) installed and authenticated:

```bash
# 1. Authenticate with Google Cloud
gcloud auth login

# 2. Set your Google Cloud Project
gcloud config set project gen-lang-client-0020619450

# 3. Enable necessary Google Cloud APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# 4. Deploy directly from source code to Cloud Run
gcloud run deploy facttodo \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000 \
  --set-env-vars NEXT_PUBLIC_FIREBASE_PROJECT_ID=gen-lang-client-0020619450
```

### Method C: Deploy Firestore Rules & Indexes
Deploy the security rules and composite indexes to your Firebase/GCP project:

```bash
# Deploy Firestore security rules
firebase deploy --only firestore:rules

# Deploy Firestore indexes
firebase deploy --only firestore:indexes
```

