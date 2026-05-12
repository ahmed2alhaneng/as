# Security Specification for Qasr Al-Ma'rifah Portal

## Data Invariants
1. Only authenticated admins can modify any data (teachers, events, schedules, configuration).
2. The user profile/settings are read-only for public but read/write for admin.
3. Every document must have a valid structure.
4. Timestamps should be server-assigned.

## The Dirty Dozen Payloads
(These should be denied)
1. **Unauthorized Write**: Try to update site theme without being logged in.
2. **Identity Spoofing**: Create a teacher document with a fake ID.
3. **Ghost Fields**: Add `isVerified: true` to a teacher document to bypass logic.
4. **Massive Payload**: Inject 1MB of text into a teacher's `name` field.
5. **Invalid Enum**: Set event category to `party` (not in `thursday` or `stars`).
6. **Immutable Field Change**: Try to change `createdAt` on an event.
7. **Cross-User Injection**: An admin trying to delete an internal system config document not defined set.
8. **Path Poisoning**: Inject `../` or special characters into document IDs.
9. **Role Escalation**: Try to add oneself to an `admins` collection.
10. **Orphaned Writes**: Create an event with a non-existent parent ID (if applicable).
11. **Client Timestamp**: Send a future date for `updatedAt`.
12. **Blanket Query**: Query all teachers without appropriate filters if they were private (here they are public, but reading `admins` collection should be blocked).

## Test Runner
I will verify these manually and via logic checks in the rules.
