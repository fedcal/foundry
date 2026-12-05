/** Applied 2024-03-02. Creates the users collection. */
export const id = '0001_init';

export function up(db) {
  return { ...db, users: db.users ?? [] };
}
