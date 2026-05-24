# SMS provider migration guide

The mobile app reads bank SMS on **Android only** via a pluggable `SmsProvider` (`apps/mobile/src/sms/`).

## Current stack

- **Expo SDK 52** with **dev client** (not Expo Go)
- `react-native-get-sms-android`
- `READ_SMS` permission in `app.json`

## When to migrate

Migrate if you hit repeated issues such as:

- Prebuild failures after Expo upgrades
- SMS module not linked in release builds
- Permission granted but inbox reads return empty

## Option A: React Native CLI

1. Create `npx @react-native-community/cli init ExpenseTracker`
2. Copy `src/` (parsers, db, api, services) from this app
3. Install `react-native-get-sms-android` and link per its README
4. Implement `SmsProvider` in `src/sms/android-rn-cli.ts` using the same `reader.ts` logic
5. Point `getSmsProvider()` to the new module

## Option B: Flutter

1. Use `telephony` or `flutter_sms_inbox` for date-range reads
2. Port regex parsers from `src/parsers/`
3. Keep the same FastAPI backend and OpenAPI contract

## Backend unchanged

SMS parsing stays on-device. Only parsed fields sync to the API. Merchant normalization, masking, and AI cache are server-side.
