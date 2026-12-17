# Security Specification — National Khela Ghor

## 1. Data Invariants
1. **Bootstrapped & Verified Admin RBAC**: Only verified (`email_verified == true`) `niloyparves69@gmail.com` or verified users with an existing `/admins/{uid}` document can read customer PII (`/orders`), list user profiles, mutate `/products` or `/settings`, or update order statuses.
2. **No Self-Assigned Roles**: `/users/{uid}` profiles contain no `role` or `isAdmin` field, and `/admins/{adminUid}` can only be created or deleted by the bootstrapped owner (`niloyparves69@gmail.com`).
3. **Strict PII Isolation**: Customer `customerName`, `phone`, and `address` live exclusively in `/orders/{orderId}` (admin-only `get` and `list`). Public order tracking uses `/order_tracking/{orderId}` (no PII, `get` by exact `orderId` only, `list` denied).
4. **Atomic Order + Tracking Creation**: Creating `/orders/{orderId}` requires `status == 'পেন্ডিং'`, `serverCreatedAt == request.time`, and synchronous atomic creation of `/order_tracking/{orderId}` (`existsAfter` / `getAfter`).
5. **Path ID & Payload Bounds**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and all strings, numbers, and bounded arrays enforce exact `hasAll` / `hasOnly` / `.size()` constraints.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation**: User creates `/users/{uid}` with extra field `isAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` rejects).
2. **Direct Admin Registration**: Non-owner writes `/admins/{ownUid}` -> `PERMISSION_DENIED` (`isBootstrappedAdmin()` required).
3. **Unverified Email Admin Spoof**: Token has `email: 'niloyparves69@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **PII Blanket Read**: Signed-in non-admin runs `get` or `list` on `/orders` -> `PERMISSION_DENIED`.
5. **Tracking Enumeration**: Guest runs `list` on `/order_tracking` -> `PERMISSION_DENIED`.
6. **Pre-Confirmed Order Forgery**: Guest creates `/orders/NKG-9999` with `status: 'ডেলিভার্ড'` -> `PERMISSION_DENIED`.
7. **Orphan Order Without Tracking**: Guest creates `/orders/NKG-9999` without batch-creating `/order_tracking/NKG-9999` -> `PERMISSION_DENIED` (`existsAfter` fails).
8. **Shadow Field Injection on Product**: Payload adds `hiddenDiscount: true` on `/products/bad-01` -> `PERMISSION_DENIED` (`hasOnly` rejects).
9. **Resource Exhaustion (1MB String)**: Product `description` or document ID exceeds max length -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Document ID contains `/`, spaces, or `..` -> `PERMISSION_DENIED` (`isValidId` rejects).
11. **Timestamp Forgery**: `serverCreatedAt` set to client past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
12. **UID Impersonation on User Profile**: User A creates `/users/userB` with `uid: 'userB'` -> `PERMISSION_DENIED`.
