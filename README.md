# Zero-Fee Automatic UPI Subscription System (Lightweight)

This project is a streamlined Next.js 14 application that implements a fully automated, zero-fee UPI payment confirmation system using Firebase Firestore and Google Apps Script.

## 🚀 Optimized Structure
The project has been cleaned up to include only the essential files for the subscription system:
- **`src/app/api/webhook/confirm-upi/`**: Secure backend webhook for automated payment confirmation.
- **`src/components/`**: Lightweight UI components (Pricing Card, Payment Modal, Subscription Lock).
- **`src/lib/`**: Firebase and Firebase Admin SDK initializations.

## 🛠️ Setup Instructions
1. **Environment Variables**: Fill in your Firebase and UPI details in `.env.local`:
   ```env
   # Firebase Client & Admin SDK Keys
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

   # UPI Details
   NEXT_PUBLIC_UPI_ID=aman574664@okhdfcbank
   NEXT_PUBLIC_UPI_NAME=Aman
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Run Development Server**:
   ```bash
   npm run dev
   ```

## 🔄 Core Workflow
1. **Selection**: User chooses a credit pack on the frontend.
2. **Payment**: User scans the generated UPI QR code and pays via any UPI app.
3. **Confirmation**: A Google Apps Script reads your bank's "Money Credited" email and pings the `/api/webhook/confirm-upi` endpoint.
4. **Activation**: Firestore is updated via `admin-sdk` with `FieldValue.increment`.
5. **Real-time Update**: The frontend (`onSnapshot`) detects the change and instantly unlocks access for the user.

## 📦 Removed Redundant Files
The following unnecessary components were removed to optimize the project:
- Legacy WordPress plugin structure (admin, includes, libs, etc.)
- Unused Next.js boilerplate assets (default SVGs)
- Duplicate configuration files
