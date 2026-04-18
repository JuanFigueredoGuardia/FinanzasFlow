# Security Specification - FinanzaFlow

## Data Invariants
1. All documents must belong to a `userId` that matches the authenticated user's UID.
2. Amounts must be positive numbers.
3. Dates must be valid and strings.
4. Categories must be strings with maximum length.
5. Users can only read/write their own data.

## The "Dirty Dozen" Payloads (Red Team Test Cases)
1. **Identity Theft**: Create an expense with `userId` of another user. (Denied)
2. **Shadow Field**: Update an expense adding a field `isAdmin: true`. (Denied)
3. **Price Poisoning**: Set `amount` to -500. (Denied)
4. **ID Injection**: Use a 2KB string as a document ID. (Denied)
5. **PII Leak**: Try to read another user's profile document. (Denied)
6. **State Shortcut**: If there was a status, jump from 'pending' to 'reversed'. (N/A)
7. **Bypass Verification**: Write as a user with `email_verified: false` (if required). (Denied)
8. **Orphan Write**: Write a subscription without a valid user document. (Denied)
9. **Mass Update**: Change `userId` of an existing expense. (Denied)
10. **Resource Exhaustion**: Send a 1MB string in `name`. (Denied)
11. **Type Poisoning**: Send `amount` as a boolean. (Denied)
12. **Timestamp Spoofing**: Provide a custom `createdAt` date from the client. (Denied)

## Test Plan
- Verify that every collection has a `userId` check.
- Verify that `affectedKeys().hasOnly()` is used for updates.
- Verify `isValidId()` for all document IDs.
