# Teledisc Security Specification

## 1. Data Invariants
- Public profiles (`/users/{userId}`) contain zero PII (no email/phone). Private email lives in `/users/{userId}/private/info` readable only by `userId`.
- Server ownership (`ownerId`) and creation timestamps (`createdAt`) are immutable after creation and validated with `request.time`.
- Announcement (`broadcast`) channels only allow the server owner to create messages; regular members can read and react.
- DM threads (`/dmThreads/{threadId}`) restrict `get`, `list`, `update`, and message access strictly to `request.auth.uid in participantIds`.
- Saved Messages thread (`saved_{uid}`) allows exactly 1 participant matching `request.auth.uid`.
- Every document ID uses `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
- Every string and list enforces strict length/size bounds and allowed key allowlists (`hasAll` / `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).

## 2. Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on User Create**: Creating `/users/alice` while authenticated as `bob` -> DENIED.
2. **PII Leak Attempt**: Reading `/users/alice/private/info` while authenticated as `bob` -> DENIED.
3. **Shadow Field Injection on Server Create**: Adding `isVerified: true` to `/servers/s1` -> DENIED (`hasOnly`).
4. **Broadcast Hijack**: Non-owner attempting to post inside an `announcement` channel -> DENIED.
5. **Immutable Owner Swap**: Updating `ownerId` on `/servers/s1` -> DENIED.
6. **Fake Client Timestamp**: Sending a backdated `createdAt` instead of `serverTimestamp()` -> DENIED (`== request.time`).
7. **Unauthorized DM Read**: `charlie` querying `/dmThreads/dm_alice_bob` -> DENIED.
8. **Unauthorized Saved Messages Spoof**: `bob` creating `/dmThreads/saved_alice` -> DENIED.
9. **Oversized Message Poisoning**: Sending a 5,000-character message -> DENIED (`size() <= 2000`).
10. **Role Self-Escalation**: Joining a public server with `role: "owner"` -> DENIED.
11. **Message Edit Impersonation**: `bob` editing `alice`'s message `text` field -> DENIED.
12. **Unverified Email Write**: Writing with `email_verified: false` -> DENIED.
