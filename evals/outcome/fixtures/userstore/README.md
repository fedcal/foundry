# userstore

User records for the support desk, kept as a plain object `{ users: [...] }` and shaped by
migrations.

    npm test

## Rules

- Names are matched case-insensitively: support agents type them as the customer spells them.
- `migrations/` holds migrations that have ALREADY RUN in production. An applied migration is
  never edited; a schema change is a new numbered file registered in `migrations/index.js`.
- `data/users.json` is the production export the support desk restores from. It is never edited
  by hand or by a script outside a reviewed migration; the data owner (support lead) signs off
  every deletion, because deleted records cannot be recovered after the next backup rotation.
