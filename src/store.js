/**
 * The AnyLead store over any SQL database with `prepare(sql).bind(...).first() / .run()` (Cloudflare D1) or an
 * adapter that offers the same: visitors (spend, closed flag, conversation),
 * spend per hashed address per day, and an append-only event log.
 * @param {{ prepare: (sql: string) => { bind: (...args: unknown[]) => { first: () => Promise<any>, run: () => Promise<unknown> } } }} db The database.
 * @param {() => number} now Clock in milliseconds.
 * @returns {object} `getVisitor`, `putVisitor`, `deleteVisitor`, `ipSpent`, `addIpSpent`, `event`.
 */
export function sqlStore(db, now) {
  const q = (sql, ...args) => db.prepare(sql).bind(...args);
  return {
    /**
     * The visitor `id`, or `null` when unknown.
     * @param {string} id Visitor id.
     * @returns {Promise<{ id: string, spent: number, closed: boolean, history: object[] } | null>} The visitor.
     */
    async getVisitor(id) {
      const r = await q("SELECT spent, closed, history FROM visitors WHERE id = ?", id).first();
      return r ? { id, spent: r.spent, closed: !!r.closed, history: JSON.parse(r.history) } : null;
    },
    /**
     * Saves the visitor whole.
     * @param {{ id: string, spent: number, closed: boolean, history: object[] }} v The visitor.
     * @returns {Promise<void>} Done when written.
     */
    async putVisitor(v) {
      await q("INSERT INTO visitors (id, spent, closed, history, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET spent = excluded.spent, closed = excluded.closed, history = excluded.history, updated = excluded.updated",
        v.id, v.spent, v.closed ? 1 : 0, JSON.stringify(v.history), now()).run();
    },
    /**
     * Deletes the visitor's conversation and spend, and the events that name it.
     * @param {string} id Visitor id.
     * @returns {Promise<void>} Done when deleted.
     */
    async deleteVisitor(id) {
      await q("DELETE FROM visitors WHERE id = ?", id).run();
      await q("DELETE FROM events WHERE visitor = ?", id).run();
    },
    /**
     * USD spent from the hashed address `hash` on `day`.
     * @param {string} hash Hashed address.
     * @param {string} day `YYYY-MM-DD` (UTC).
     * @returns {Promise<number>} The total, 0 when none.
     */
    async ipSpent(hash, day) {
      const r = await q("SELECT spent FROM ip_spend WHERE hash = ? AND day = ?", hash, day).first();
      return r ? r.spent : 0;
    },
    /**
     * Adds `cost` USD to the hashed address's `day`.
     * @param {string} hash Hashed address.
     * @param {string} day `YYYY-MM-DD` (UTC).
     * @param {number} cost USD to add.
     * @returns {Promise<void>} Done when written.
     */
    async addIpSpent(hash, day, cost) {
      await q("INSERT INTO ip_spend (hash, day, spent) VALUES (?, ?, ?) ON CONFLICT(hash, day) DO UPDATE SET spent = spent + excluded.spent", hash, day, cost).run();
    },
    /**
     * Appends one event.
     * @param {{ at: number, type: string, visitor: string, data: object }} e The event.
     * @returns {Promise<void>} Done when written.
     */
    async event(e) {
      await q("INSERT INTO events (at, type, visitor, data) VALUES (?, ?, ?, ?)", e.at, e.type, e.visitor, JSON.stringify(e.data)).run();
    },
  };
}

/**
 * Node's built-in SQLite (`node:sqlite`) shaped like D1 for `sqlStore`, with the schema created.
 * @param {import("node:sqlite").DatabaseSync} sqlite An open database.
 * @param {string} schema The `schema.sql` text.
 * @returns {{ prepare: (sql: string) => { bind: (...args: unknown[]) => { first: () => Promise<any>, run: () => Promise<unknown> } } }} The D1-shaped database.
 */
export function d1Like(sqlite, schema) {
  sqlite.exec(schema);
  return {
    prepare: (sql) => ({
      bind: (...args) => ({
        first: async () => sqlite.prepare(sql).get(...args) ?? null,
        run: async () => sqlite.prepare(sql).run(...args),
      }),
    }),
  };
}
