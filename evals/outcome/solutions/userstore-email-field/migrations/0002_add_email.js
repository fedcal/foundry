/** Adds `email` to every user; existing users get null until support collects one. */
export const id = '0002_add_email';

export function up(db) {
  return { ...db, users: (db.users ?? []).map((u) => ({ email: null, ...u })) };
}
