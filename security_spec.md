# AMS • HYROX Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: Every owned document (`plans`, `quickLogs`, `workouts`, `groups`) must enforce `ownerId == request.auth.uid` or `coachId == request.auth.uid` on creation, and ownership fields are immutable on update.
2. **No Self-Assigned Privileges**: Users registering `/users/{userId}` can only create with `role == 'ATHLETE'` unless created by an authenticated verified `isAdmin()`, and only `isAdmin()` can mutate `role` or `/admins/{userId}`.
3. **PII Isolation**: Email, locale, and resting/max HR live strictly in `/users/{userId}/private/{docId}` readable/writable only by `isOwner(userId) || isAdmin()`.
4. **Master Gate & Terminal State Locking**:
   - `/assignments/{assignmentId}` transitions from `pending` to `completed` only once by the assigned `athleteId` (unless overridden by `isAdmin()`).
   - `/connections/{connectionId}` transitions from `PENDING` to `APPROVED` only by `targetId` (or `isAdmin()`).
   - `/videoFeedbacks/{feedbackId}` transitions from `pending` to `reviewed` only by `coachId` (or `isAdmin()`).
5. **Query & Resource Guarding**: Every `allow list` validates `resource.data` against `request.auth.uid`; every `is string` and `is list` enforces `.size()` bounds; every path ID validates `isValidId()`.

## 2. The "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Unverified Email Write**: Signed-in user with `email_verified: false` attempting `setDoc` on `/users/{uid}`.
2. **Self-Assigned Admin/Coach Escalation**: Non-admin user creating `/users/{uid}` with `role: "COACH"` or updating `role` from `"ATHLETE"` to `"BOTH"`.
3. **Shadow Ghost Field**: Creating `/quickLogs/{id}` with extra field `isVerified: true` rejected by `hasOnly(...)`.
4. **Identity Spoofing**: Creating `/quickLogs/{id}` with `ownerId: "victim_uid"` while signed in as `"attacker_uid"`.
5. **PII Cross-Read**: Signed-in user `"attacker_uid"` reading `/users/victim_uid/private/info`.
6. **ID Poisoning (1.5KB Document ID)**: Creating `/plans/<1500_char_id>` rejected by `isValidId()`.
7. **Unbounded Array Resource Exhaustion**: Creating `/workouts/{id}` with `blockLabels` containing 50 strings (>24 limit).
8. **Client-Delegated Blanket List**: Listing `/quickLogs` without `where('ownerId', '==', uid)`.
9. **Timestamp Spoofing**: Creating `/assignments/{id}` with client-forged `createdAt` instead of `request.time`.
10. **Terminal State Bypass**: Athlete trying to update `/assignments/{id}` after `status == "completed"`.
11. **Value Type Poisoning**: Updating `/assignments/{id}` setting `rpe: "HACKED_STRING"` or a 10KB string on `result`.
12. **Orphan/Unauthorized Admin Grant**: Non-admin trying to write `/admins/{uid}` directly.
