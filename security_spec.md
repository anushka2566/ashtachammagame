# Security Specification — Ashta Chamma Firestore Rules

## 1. Data Invariants
1. A user profile at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. Private PII at `/users/{userId}/private/account` is strictly isolated from public profile fields and restricted exclusively to the authenticated owner (`request.auth.uid == userId` and `docId == 'account'`).
3. Collection-wide `list` queries on `/users` and `/users/{userId}/private` are denied (`allow list: if false`) to prevent user enumeration or PII scraping.
4. Immutable ownership (`uid`) and creation timestamp (`createdAt`) cannot be altered after creation.
5. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. Every string field has strict `.size()` bounds and `preferredTheme` is restricted to `['parchment', 'sandalwood']`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/userA`.
2. Authenticated `list` query on `/users` to scrape profiles.
3. Cross-user read of `/users/userB/private/account` by `userA`.
4. Unverified email user attempting to create `/users/userA`.
5. Spoofed `uid` during create (`/users/userA` with `data.uid = "userB"`).
6. Shadow/ghost field injection (`isAdmin: true`) during create or update.
7. Oversized `displayName` (> 50 chars) or empty `displayName` (`""`).
8. Invalid `photoURL` (> 500 chars) or non-string `photoURL`.
9. Negative `gamesWon` or `gamesPlayed` (`-5`) or float values.
10. Invalid `preferredTheme` (`"hacker_neon"`).
11. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
12. Modifying immutable `uid` or `createdAt` during an `update`.
