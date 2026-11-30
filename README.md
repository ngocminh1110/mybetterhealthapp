# My Better Health — Mobile Nutrition Tracker

A mobile app (Android) that helps users track daily calories and nutrition.
Users can search food products or scan barcodes, log meals, set daily goals
and see their progress and history.

> Course project for **Mobile Programming (SOF008AS3AE-3007)**,
> Haaga-Helia University of Applied Sciences. Author: **Minh Doan**

## Screenshots
## Screenshots

| Sign in | Today | Food details |
| --- | --- | --- |
| ![Sign in](docs/screenshots/01-sign-in.jpg) | ![Today](docs/screenshots/02-today.png) | ![Food details](docs/screenshots/03-food-details.jpg) |

| Diary (today) | Diary (yesterday) | History |
| --- | --- | --- |
| ![Diary today](docs/screenshots/04-diary-today.jpg) | ![Diary yesterday](docs/screenshots/04-diary-yesterday.jpg) | ![History](docs/screenshots/05-history.jpg) |

## Features

- **Authentication** with Firebase: sign up, log in, log out, reset password by email.
  Strong password rules and friendly error messages. The login is saved on the phone.
- **Food search** by name with the Open Food Facts API.
- **Barcode scanner** with the phone camera (EAN-13, EAN-8, UPC).
- **Food details**: nutrition per 100 g, choose the amount (g) and the meal, live nutrition preview.
- **Meal diary**: foods grouped by breakfast, lunch, dinner and snacks; edit the amount,
  delete a food, move between days.
- **Dashboard**: today's calories, protein, carbs and fat compared with the daily goals.
- **History**: bar chart of calories per day (last 7 or 30 days), averages and days within the goal.
- **Settings**: personal daily goals saved in the cloud.
- **Real-time data**: all screens update by themselves when a meal is added, edited or deleted.
- Loading, error and empty states on every screen that loads data.

## Tech stack

| Area            | Technology                                         |
| --------------- | -------------------------------------------------- |
| Framework       | React Native + Expo (SDK 58)                       |
| Language        | TypeScript (strict mode)                           |
| Navigation      | Expo Router (file-based routing, protected routes) |
| Authentication  | Firebase Authentication (email + password)         |
| Database        | Cloud Firestore (real-time listeners) + security rules |
| Food data       | Open Food Facts REST API                           |
| Device features | Expo Camera (barcode scanning)                     |
| Testing         | Jest + jest-expo (58 unit tests)                   |
| Code quality    | ESLint (eslint-config-expo), TypeScript            |

## Project structure

```
src/
├── app/            # Screens (Expo Router: every file is a route)
│   ├── (auth)/     # Sign in, Sign up, Forgot password
│   └── (app)/      # Logged-in area: 5 tabs, food details, barcode scanner
├── components/     # Reusable UI components (ui/ = basic building blocks)
├── constants/      # API settings, default goals, labels
├── hooks/          # Custom hooks: useFoodSearch, useProduct, useMeals, useGoals
├── providers/      # React context: AuthProvider (Firebase Authentication)
├── services/       # Firebase, Firestore and Open Food Facts code
├── theme/          # Colors, spacing, font sizes
├── types/          # Shared TypeScript models
└── utils/          # Pure functions (calculations, validation, dates) + unit tests
```

**Design idea:** screens only show the UI. Network and database code is in `services/`,
state logic is in `hooks/`, and calculations are pure functions in `utils/` with unit tests.

## Data model (Cloud Firestore)

```
users/{userId}                    { goals: { calories, protein, carbs, fat }, updatedAt }
users/{userId}/meals/{mealId}     { date, mealType, foodName, brand, grams,
                                    per100g, nutrients, createdAt }
```

Security rules ([firestore.rules](firestore.rules)): a user can only read and write
their own documents.

## Getting started

Requirements: Node.js 20+, the **Expo Go** app on an Android phone, and a Firebase project
with **Authentication (Email/Password)** and **Cloud Firestore** turned on.

1. Install the packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add the values from
   Firebase Console → Project settings → Your apps → Web app.
3. Publish the rules from [firestore.rules](firestore.rules) in Firebase Console → Firestore → Rules.
4. Start the app and scan the QR code with Expo Go:
   ```bash
   npx expo start
   ```

Other scripts:

```bash
npm test            # unit tests
npm run lint        # ESLint
npm run typecheck   # TypeScript check
```

## Known limitations and future ideas

- New foods are always added to today (not to an earlier day).
- Meal reminders (notifications) and dark mode are planned but not built yet.
- Food data quality depends on Open Food Facts: some products have no nutrition values.

## Data source

Food data comes from [Open Food Facts](https://world.openfoodfacts.org),
an open database under the Open Database License (ODbL).