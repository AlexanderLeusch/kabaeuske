// Verbindet worker.mjs mit Postgres. transaction(work) übergibt work eine Funktion query(text, werte),
// die {rows, count} liefert, und schließt die Transaktion ab.
export function postgresDB(transaction) {
  return {
    prepare(sql) {
      let index = 0, params = [];
      const text = sql.replace(/\?/g, () => '$' + ++index);
      const writes = !/^\s*SELECT\b/i.test(sql);
      const execute = () => transaction(async query => {
        // Schreibvorgänge nacheinander. Sonst könnten zwei Buchungen gleichzeitig dieselben freien Plätze zählen.
        if (writes) await query('SELECT pg_advisory_xact_lock(136)', []);
        return query(text, params);
      });
      return {
        bind(...values) { params = values; return this; },
        run: async () => ({meta:{changes:(await execute()).count}}),
        all: async () => ({results:(await execute()).rows}),
        first: async () => (await execute()).rows[0] ?? null
      };
    }
  };
}
