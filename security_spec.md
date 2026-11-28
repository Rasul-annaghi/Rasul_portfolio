# Portfolio Firestore Security Specification

## 1. Data Invariants
1. **Single Verified Admin**: Only `rasulannaghi@gmail.com` with `request.auth.token.email_verified == true` may create, update, or delete portfolio content (`siteProfile`, `projects`, `certificates`, `achievements`, `experiences`, `skillGroups`) or read/manage `contactMessages`.
2. **Public Read-Only Content**: Portfolio collections (`siteProfile`, `projects`, `certificates`, `achievements`, `experiences`, `skillGroups`) are publicly readable so visitors can browse the site without signing in, and never contain visitor PII.
3. **Strict PII Isolation**: `contactMessages` contains visitor names and emails. Public visitors may ONLY `create` a validated message with `status == 'unread'` and `createdAt == request.time`. Only the verified admin may `get`, `list`, `update`, or `delete` `contactMessages`.
4. **Immutable Timestamps & Strict Keys**: Every collection enforces `keys().hasAll(...) && keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, `createdAt == existing().createdAt` immutability, `createdAt == request.time` on create, `updatedAt == request.time` on update, and `isValidId()` regex guards on document IDs.
5. **Bounded Arrays & Strings**: Every string has a strict `.size()` upper bound matching `firebase-blueprint.json`. Every array (`tags`, `highlights`, `items`) has a bounded `.size()` limit and validates element type at index 0 when non-empty.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Project Creation**: Anonymous client attempts `create` on `/projects/hack-1` -> MUST FAIL (`PERMISSION_DENIED`).
2. **Non-Admin Authenticated Write**: Signed-in user `other@example.com` (verified) attempts `update` on `/siteProfile/main` -> MUST FAIL (`PERMISSION_DENIED`).
3. **Unverified Admin Email Spoof**: User with email `rasulannaghi@gmail.com` and `email_verified: false` attempts `create` on `/projects/spoof-1` -> MUST FAIL (`PERMISSION_DENIED`).
4. **Shadow Field Injection on Project**: Admin sends valid Project payload plus ghost field `isAdminBypass: true` -> MUST FAIL (`PERMISSION_DENIED`).
5. **Resource Exhaustion / 1MB String**: Admin sends Project with `title` length > 140 chars or `description` length > 3000 chars -> MUST FAIL (`PERMISSION_DENIED`).
6. **ID Poisoning**: Admin attempts `create` at `/projects/bad$id/with..chars` (failing `^[a-zA-Z0-9_-]+$`) -> MUST FAIL (`PERMISSION_DENIED`).
7. **Unbounded Array Injection**: Admin attempts `create` on `/projects/p1` with 25 `tags` (exceeds max 10) or non-string first element `[123]` -> MUST FAIL (`PERMISSION_DENIED`).
8. **Client-Forged Timestamp**: Admin sends `createdAt: Timestamp(2020-01-01)` instead of `request.time` on create -> MUST FAIL (`PERMISSION_DENIED`).
9. **Immutable `createdAt` Tampering**: Admin attempts to modify `createdAt` during an `update` on `/projects/p1` -> MUST FAIL (`PERMISSION_DENIED`).
10. **PII Leak (`contactMessages` read)**: Non-admin or anonymous user attempts `get` or `list` on `/contactMessages` -> MUST FAIL (`PERMISSION_DENIED`).
11. **Contact Message Status Spoofing**: Visitor attempts to `create` a contact message with `status: "read"` or extra shadow field `priority: "high"` -> MUST FAIL (`PERMISSION_DENIED`).
12. **Invalid Skill Category Length or URL Scheme**: Admin attempts to `create` a `skillGroups` doc with an empty or >80-char `category`, or sets `cvUrl`/`photoUrl` to `javascript:alert(1)` or `http://...` -> MUST FAIL (`PERMISSION_DENIED`).
