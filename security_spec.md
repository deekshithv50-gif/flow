# FreshMart Security Specification

## 1. Data Invariants
1. A `UserProfile` document under `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`. Collection-level `list` on `/users` is denied.
2. A `WorkspaceFile` document under `/users/{userId}/workspaces/{workspaceId}` must carry `ownerId == request.auth.uid`, valid `filePath` and `content` lengths, and server timestamp `updatedAt == request.time`.
3. A `UserOrder` document under `/users/{userId}/orders/{orderId}` must carry `ownerId == request.auth.uid`, positive `total` and `itemCount`, valid `orderId`, and server timestamp `createdAt == request.time`. Orders are immutable once written.

## 2. Adversarial Payloads Tested
1. Unauthenticated read/write to `/users/{userId}` -> `PERMISSION_DENIED`
2. Authenticated read to `/users/{otherUserId}` -> `PERMISSION_DENIED`
3. Unverified email write (`email_verified == false`) -> `PERMISSION_DENIED`
4. Collection `list` scraping on `/users` -> `PERMISSION_DENIED`
5. Shadow field injection (`isAdmin: true`) in `UserProfile` -> `PERMISSION_DENIED`
6. Oversized `content` (>32000 chars) in `WorkspaceFile` -> `PERMISSION_DENIED`
7. Spoofed `ownerId` mismatch in `WorkspaceFile` -> `PERMISSION_DENIED`
8. Client-forged `updatedAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`
9. Invalid document ID containing path injection or >128 chars -> `PERMISSION_DENIED`
10. Modifying `ownerId` or `orderId` after creation -> `PERMISSION_DENIED`
11. Negative `total` or `itemCount <= 0` in `UserOrder` -> `PERMISSION_DENIED`
12. Deleting or overwriting an immutable `UserOrder` -> `PERMISSION_DENIED`
