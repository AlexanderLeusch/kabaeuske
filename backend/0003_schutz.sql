-- Zähler für den Schutz vor automatischen Buchungen, siehe schutz.mjs. Enthält nur Prüfwerte.
CREATE TABLE IF NOT EXISTS guard_log (
  booking TEXT PRIMARY KEY NOT NULL,
  show_id TEXT NOT NULL,
  person TEXT NOT NULL,
  line TEXT NOT NULL,
  size INTEGER NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS guard_log_time ON guard_log(created);
CREATE INDEX IF NOT EXISTS guard_log_person ON guard_log(person,show_id);
