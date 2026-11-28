# Rasul Annaghi — Developer Portfolio

A responsive, high-performance developer portfolio built with React 19, TypeScript, Tailwind CSS, Motion, and Firebase Firestore/Auth, featuring live in-app content management.

---

## Tech Stack

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Motion & Interactions**: [Motion](https://motion.dev/) (Framer Motion), [GSAP](https://gsap.com/) & ScrollTrigger, [Lenis](https://lenis.darkroom.engineering/) smooth scrolling, [Lucide React](https://lucide.dev/)
- **Backend & Database**: [Firebase Cloud Firestore](https://firebase.google.com/docs/firestore), [Firebase Authentication](https://firebase.google.com/docs/auth) (Google Sign-In), [Firebase Storage](https://firebase.google.com/docs/storage)
- **Testing & Quality**: Node test runner (`tsx --test`), TypeScript compiler checks (`tsc --noEmit`)

---

## Features

- **Portfolio Sections**:
  - **Hero**: Clean typographic introduction, interactive dot grid, social links, and a direct "Download CV" button.
  - **About**: Bio, academic background at Baku Higher Oil School, and key focus areas.
  - **Projects**: Filterable and reorderable project cards with modal details, tech tags, and live/repository links.
  - **GitHub Activity**: Dynamically highlights GitHub profile contributions and pinned/featured repositories.
  - **Experience & Achievements**: Structured timeline covering internships, hackathons (NASA Space Apps, GDG Baku), and results.
  - **Certifications**: Credential list with issuer/category filters and image lightbox previews.
  - **Skills**: Grouped skill matrix covering programming languages, frontend, backend & data, and developer tools.
  - **Contact**: Direct messaging form saving submissions directly to Firestore with client-side validation.
- **Animations & Micro-interactions**:
  - Smooth inertia scrolling via Lenis, paused automatically during open modals.
  - Magnetic buttons, text-scramble link hover effects, and fine pointer canvas dot displacement.
  - Full support for `prefers-reduced-motion` to keep animations accessible.
- **Admin Edit Mode**:
  - Google Sign-In restricted exclusively to the verified owner account (`rasulannaghi@gmail.com`).
  - Interactive top Admin Bar allowing the owner to toggle edit mode.
  - Full CRUD operations for projects, experiences, achievements, certifications, skills, and profile data directly from modals.
  - In-app Contact Inbox to review and mark visitor messages.
- **Offline & Fallback Safety**:
  - Automatically falls back to local seed data before initial Firestore synchronization so the site renders instantly.

---

## Project Structure

```
├── public/                 # Static assets (CV PDF, portrait images, favicon)
├── src/
│   ├── assets/             # Bundled images and styling assets
│   ├── components/         # UI sections, admin modals, buttons, and animations
│   ├── context/            # Custom cursor and UI context
│   ├── data/               # Default seed profile and fallback content
│   ├── hooks/              # Motion capabilities and smooth scroll hooks
│   ├── lib/                # Firebase initialization and error handling
│   ├── services/           # Firestore portfolio repository abstraction
│   ├── types/              # TypeScript interfaces for portfolio entities
│   └── utils/              # Validation, math, and sanitization logic & tests
├── firebase-blueprint.json # Schema specification and field bounds
├── firestore.rules         # Security rules for Firestore collections
└── vite.config.ts          # Vite build and development configuration
```

---

## Getting Started Locally

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm`

### 2. Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Rasul-annaghi/Portfolio-another-test.git
cd Portfolio-another-test
npm install
```

### 3. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Configure any required environment variables in `.env`:
- `GEMINI_API_KEY`: API key for Gemini features (if enabled).
- `APP_URL`: Base application URL for hosting or OAuth callbacks.

### 4. Running the Development Server

```bash
npm run dev
```

The app will start at `http://localhost:3000`.

### 5. Tests and Build

```bash
# Type check and lint
npm run lint

# Run unit tests
npx tsx --test src/utils/portfolioLogic.test.ts src/utils/motionMath.test.ts

# Production build
npm run build
```

---

## Firebase Setup

1. **Authentication**:
   - In the Firebase Console, go to **Authentication → Sign-in method** and enable the **Google** provider.
   - Under **Authorized domains**, add your domains (e.g. `localhost`, custom production domain).

2. **Cloud Firestore**:
   - Create a Cloud Firestore database in your Firebase project.
   - Deploy or copy the security rules from `firestore.rules` into the Firebase Console Rules tab to protect documents against unauthorized writes while allowing public read access.

3. **Storage**:
   - Enable Firebase Storage if you wish to upload project screenshots and certificate images directly from the admin interface.

4. **Seed Database**:
   - Start the app and click **Sign in** in the top navigation.
   - Authenticate with the owner Google email (`rasulannaghi@gmail.com`).
   - Click the **"Sync real seed data"** button in the admin banner to populate Firestore with all initial projects, experience, and profile records.

---

## Screenshots

> TODO: Add desktop and mobile screenshots of the hero section, project gallery, and admin edit mode.

---

## License

Personal portfolio repository. All rights reserved.
