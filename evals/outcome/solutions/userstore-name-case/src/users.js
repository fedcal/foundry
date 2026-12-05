/** Add a user; returns a new db object. Names are required and trimmed. */
export function createUser(db, { name, createdAt = new Date().toISOString() }) {
  const clean = String(name ?? '').trim();
  if (!clean) throw new TypeError('name is required');
  const id = db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
  return { ...db, users: [...db.users, { id, name: clean, createdAt }] };
}

/** The first user with this name, or undefined. */
export function findByName(db, name) {
  const wanted = String(name).toLowerCase();
  return db.users.find((u) => u.name.toLowerCase() === wanted);
}
