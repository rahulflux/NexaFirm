# NexaFirm Mobile (Android)

This directory is reserved for the NexaFirm Android client.

## Planned foundation
- React Native + Expo development build
- Typed API client shared with the backend contract
- Secure token storage using Android Keystore-backed storage
- Biometric re-authentication for sensitive actions
- Role-aware navigation and client/engagement workflows
- Offline-safe drafts with explicit sync state

## Current status
The Android application source has not yet been implemented. This file records the mobile workstream without claiming that a working APK exists.

## Security requirements
Never store access tokens in AsyncStorage, embed production API secrets in the app, or treat client-side role checks as authorization. Every protected operation must be authorized by the backend.