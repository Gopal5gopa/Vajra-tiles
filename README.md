# VAJRA – Tile Adhesive & Construction Chemicals Business Platform

Complete full-stack corporate web application, Progressive Web App (PWA), and secure Admin Dashboard for **VAJRA**.

## 1. Figma Design System & Responsive Frames

Interactive frame previews are built directly into the application at `/design-frames`:

1. **Desktop Frame (1440px)**: Full 12-section corporate layout (`1280px` max content container), 3-zone sticky top navigation bar, 12-column hero split, and 3-column product cards.
2. **Android Mobile Frame (390px)**: Single-column vertical flow, 44px touch targets, slide-down mobile navigation drawer, and installable PWA prompt.
3. **iPhone Mobile Frame (393px)**: iOS Safari `apple-touch-icon` support and guided Add-to-Home-Screen install sheet.
4. **Tablet Frame (768px)**: Adaptive 2-column grid for Company Profile, Products, Why Choose VAJRA, and forms.
5. **Admin Dashboard Frame (1440px)**: Protected workspace at `/admin` with sidebar navigation, tabular enquiry management, image upload, and 1-click product activation.

### Brand Tokens (60-30-10 Palette)
- **Primary Royal Blue**: `#0E2A8C` / `#1338BE`
- **Accent Bright Yellow**: `#FACC15`
- **Canvas & Surfaces**: `#FFFFFF` / `#F8FAFC`
- **Typography**: `Outfit` (Display), `Plus Jakarta Sans` (Body), `JetBrains Mono` (Tabular numerals, PIN codes, phone numbers)

## 2. Folder Structure

```text
├── public/                 # PWA icons (192x192, 512x512, maskable, apple-touch-icon, icon.svg)
├── server/
│   ├── auth.ts             # scrypt password hashing + HMAC Bearer session tokens
│   ├── db.ts               # MongoDB driver with local JSON persistence fallback
│   ├── seedData.ts         # Editable VAJRA defaults and initial 5 product categories
│   ├── validation.ts       # Input sanitization and form validation
│   └── validation.test.ts  # Server unit tests
├── src/
│   ├── assets/images/      # Brand and product packaging photography
│   ├── components/         # Modular UI sections, Google Maps, PWA install, Admin & Frames
│   ├── hooks/              # PWA install and online status hooks
│   ├── types/              # Shared TypeScript interfaces
│   ├── utils/              # Pure business rules + unit tests
│   ├── App.tsx             # Route & 12-section homepage orchestrator
│   ├── index.css           # Tailwind CSS v4 & typography variables
│   └── main.tsx            # React mount & Maps quota listener
├── server.ts               # Express server + Vite middleware + REST APIs + multer uploads
├── vite.config.ts          # Vite + VitePWA configuration
└── .env.example            # Environment variable template
```

## 3. Installation Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env` or configure via Secrets):
   - `MONGODB_URI`: MongoDB connection string (if omitted, the server uses local file storage at `data/vajra-db.json`).
   - `ADMIN_PASSWORD`: Optional administrator password (if omitted, `/admin` presents a one-time setup screen to create and hash your password).
   - `SESSION_SECRET`: Secret key for signing administrator Bearer tokens.
   - `VITE_GOOGLE_MAPS_API_KEY`: Google Maps Platform API key.
3. Run development server:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/vajraRules.test.ts server/validation.test.ts
   ```

## 4. Deployment Instructions

1. Build the frontend bundle:
   ```bash
   npm run build
   ```
2. Start the production Express server on port `3000`:
   ```bash
   npm start
   ```
3. Set `MONGODB_URI`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and `VITE_GOOGLE_MAPS_API_KEY` in your hosting environment before going live.
