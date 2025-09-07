Astro Journal (React Native)
================================

Astro Journal is a clean, scalable React Native app that lets users:

- View daily horoscopes for any zodiac sign
- Write and save daily journal entries (offline via AsyncStorage)
- Switch languages (English/Hindi) with an extensible i18n setup
- Navigate between Home and Journal screens using React Navigation

Tech Stack
---------

- React Native 0.80, React 19
- React Navigation (native-stack)
- AsyncStorage for local persistence
- i18next + react-i18next + react-native-localize for internationalization
- dayjs for dates

Project Structure
-----------------

```
src/
  App.tsx
  components/
    LanguageSwitcher.tsx
    ZodiacPicker.tsx
  context/
    AppContext.tsx
  i18n/
    index.ts
    locales/
      en.json
      hi.json
  navigation/
    index.tsx
  screens/
    HomeScreen.tsx
    JournalScreen.tsx
  services/
    storage.ts
    horoscopeService.ts
  utils/
    constants.ts
    dates.ts
```

Getting Started
---------------

Prerequisites: Node >= 18, Yarn, Xcode (iOS) and/or Android Studio (Android).

1) Install dependencies

```
yarn
```

2) iOS setup

```
cd ios && pod install && cd ..
yarn ios
```

3) Android

```
yarn android
```

Key Features & Decisions
------------------------

- Clean Architecture: Separation across `screens`, `components`, `services`, `context`, `utils`, `navigation`, `i18n`.
- State: Lightweight `AppContext` to persist selected sign and language. Easy to swap to Redux Toolkit if needed.
- Persistence: Journals and settings persisted in AsyncStorage with indexed history. Horoscope cached per day/sign for offline.
- i18n: Centralized resources (`en`, `hi`) with a `LanguageSwitcher`. Easily extend by adding more locale JSON files and updating `resources` in `src/i18n/index.ts`.
- Offline-first: Horoscope fetches cache on success, falls back to a friendly default when offline.
- Accessibility & UX: Simple, responsive layout, clear CTA, and safe-area handling.



API Notes
--------

By default the app uses a local mock dataset for horoscopes stored in `src/services/mockHoroscopes.ts` (quick demo without external dependencies). The mock is wired via `src/services/horoscopeService.ts` and cached per day/sign in AsyncStorage.

To switch to a real API later, replace `fetchHoroscopeMock` with a network fetch and keep the same return shape (`description: string`).

Testing
-------

```
yarn test
```


