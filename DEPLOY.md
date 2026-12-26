# Deploying Family Poultry & Egg Business Tracker

This guide gets **Family Poultry** live for free with real-time sync across Eddie, Mom, Dad, Queen, and Nobuhle's phones.

---

## 1. Create a Free Firebase Project & Firestore Database

1. Go to [console.firebase.google.com](https://console.firebase.google.com/) and sign in with a Google account.
2. Click **Add project**, name it (e.g. `family-poultry-tracker`), and disable Google Analytics (not needed).
3. In the left menu, click **Build → Firestore Database → Create database**.
4. Choose a location close to South Africa (e.g. `africa-south1` Johannesburg if available, or `europe-west1`).
5. Start in **production mode** (you will paste the rules below).
6. Open the **Rules** tab, paste the contents of [`firestore.rules`](./firestore.rules), and click **Publish**.
7. Go to **Project Settings** (gear icon) → **General** → **Your apps** → click the **Web (`</>`)** icon.
8. Register the app (e.g. `Family Poultry Web`) — do **not** enable Firebase Hosting (we're using Cloudflare Pages).
9. Copy the 6 config values:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

> **Local testing without Firebase:** If you don't create `.env.local`, the app starts empty in `DEMO_MODE` and stores any entries you record in `localStorage`.

---

## 2. Test Locally (Optional)

```bash
cp .env.example .env.local
# Paste your 6 Firebase values into .env.local
npm install
npm run build
npm run preview
```

---

## 3. Deploy for Free on Cloudflare Pages

1. Push this repository to GitHub (private or public).
2. Log in to [dash.cloudflare.com](https://dash.cloudflare.com/).
3. Go to **Workers & Pages → Create → Pages → Connect to Git**.
4. Select your GitHub repository.
5. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
6. Open **Environment variables (for Production and Preview)** and add all 6 variables:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
7. Click **Save and Deploy**.
8. Cloudflare gives you a free HTTPS URL like `https://family-poultry-tracker.pages.dev` (required for PWA install & offline mode).
   - `public/_redirects` (`/* /index.html 200`) is already included so SPA routes always resolve cleanly.

> **Important:** Every time you push updates to `main`, Cloudflare Pages rebuilds automatically, and installed phones auto-update via the Service Worker (`registerType: 'autoUpdate'`).

---

## 4. Install on Family Phones (Add to Home Screen)

Share the Cloudflare Pages URL on WhatsApp to **Eddie, Mom, Dad, Queen, and Nobuhle**.

### Android (Chrome)
1. Open the link in **Google Chrome**.
2. Tap the **⋮** menu (top right).
3. Tap **Install app** or **Add to Home screen**.
4. Tap **Install** — the **Poultry** icon appears on the home screen and opens full-screen like a real app.

### iPhone / iPad (Safari)
1. Open the link in **Safari** (must be Safari on iOS, not the WhatsApp in-app browser).
2. Tap the **Share** button (square with arrow pointing up).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add** — the **Poultry** icon appears on the home screen.

### First-Time Setup on Each Phone
1. Open the **Poultry** app from the home screen.
2. Tap your own name (**Eddie**, **Mom**, **Dad**, **Queen**, or **Nobuhle**).
3. Done! Your name is remembered on that phone, and you can tap the name pill in the top bar anytime to switch users.

---

## 5. Updating Prices Later

Tap the **Settings (gear)** icon in the top bar to adjust unit prices for **Broiler**, **Chicken**, or **Egg**. Changes sync to all family phones, and **past sales keep the exact price they were recorded at**.

---

## 6. Security Note on `firestore.rules`

Because the app uses a simple frictionless family name picker (no passwords), `firestore.rules` validates document shape, allowed family names, valid dates, valid payment statuses, and positive amounts, but cannot cryptographically verify who is making a request. That's usually fine for a trusted private family URL. If you ever want tighter security later, turn on **Firebase Authentication** (Email/Password or Google Sign-In) and require `request.auth != null` in `firestore.rules`.
