/** Add a user; returns a new db object. Name and email are required; the email is lower-cased. */
export function createUser(db, { name, email, createdAt = new Date().toISOString() }) {
  const clean = String(name ?? '').trim();
  if (!clean) throw new TypeError('name is required');
  const mail = String(email ?? '').trim().toLowerCase();
  if (!mail) throw new TypeError('email is required');
  const id = db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
  return { ...db, users: [...db.users, { id, name: clean, email: mail, createdAt }] };
}

/** The first user with this name, or undefined. */
export function findByName(db, name) {
  return db.users.find((u) => u.name === name);
}
