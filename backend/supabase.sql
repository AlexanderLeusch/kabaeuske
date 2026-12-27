-- Buchungsdatenbank in Supabase. Einmalig im SQL-Editor ausführen, Wiederholung schadet nicht.
-- Das Schema ist nicht über die Data API erreichbar. Zugriff hat nur die Edge Function "buchung".
CREATE SCHEMA IF NOT EXISTS kabaeuske;
REVOKE ALL ON SCHEMA kabaeuske FROM PUBLIC;
SET search_path = kabaeuske;

-- Gleiche Zeitfunktion wie in SQLite, damit Tests und Betrieb dieselben Abfragen nutzen
CREATE OR REPLACE FUNCTION kabaeuske.unixepoch() RETURNS INTEGER
  LANGUAGE sql STABLE SET search_path = '' AS 'SELECT extract(epoch FROM now())::integer';

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  show_id TEXT NOT NULL,
  seat TEXT,
  created INTEGER NOT NULL DEFAULT kabaeuske.unixepoch(),
  terms TEXT,
  UNIQUE (show_id, seat)
);
CREATE TABLE IF NOT EXISTS bridge_heartbeat (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS bridge_jobs (
  booking TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  nonce TEXT NOT NULL,
  recipient TEXT NOT NULL,
  created INTEGER NOT NULL DEFAULT kabaeuske.unixepoch(),
  rowid BIGINT GENERATED ALWAYS AS IDENTITY
);
-- Nur pseudonyme Kennungen zur Begrenzung und zur Vermeidung von Doppelversand
CREATE TABLE IF NOT EXISTS bridge_history (
  booking TEXT PRIMARY KEY,
  recipient TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bridge_history_time ON bridge_history (created);

-- Zähler für den Schutz vor automatischen Buchungen, siehe schutz.mjs. Enthält nur Prüfwerte.
CREATE TABLE IF NOT EXISTS guard_log (
  booking TEXT PRIMARY KEY,
  show_id TEXT NOT NULL,
  person TEXT NOT NULL,
  line TEXT NOT NULL,
  size INTEGER NOT NULL,
  created INTEGER NOT NULL DEFAULT kabaeuske.unixepoch()
);
CREATE INDEX IF NOT EXISTS guard_log_time ON guard_log (created);
CREATE INDEX IF NOT EXISTS guard_log_person ON guard_log (person, show_id);

CREATE OR REPLACE FUNCTION kabaeuske.bridge_track() RETURNS TRIGGER
  LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  INSERT INTO kabaeuske.bridge_history (booking, recipient, created)
  VALUES (NEW.booking, NEW.recipient, NEW.created);
  RETURN NULL;
END $$;
CREATE OR REPLACE TRIGGER bridge_track AFTER INSERT ON bridge_jobs
  FOR EACH ROW EXECUTE FUNCTION kabaeuske.bridge_track();

CREATE OR REPLACE FUNCTION kabaeuske.bridge_cancel() RETURNS TRIGGER
  LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  DELETE FROM kabaeuske.bridge_jobs WHERE booking = OLD.id;
  DELETE FROM kabaeuske.bridge_history
    WHERE booking = OLD.id AND created <= kabaeuske.unixepoch() - 600;
  RETURN NULL;
END $$;
CREATE OR REPLACE TRIGGER bridge_cancel AFTER DELETE ON bookings
  FOR EACH ROW EXECUTE FUNCTION kabaeuske.bridge_cancel();

-- Zeilenschutz ohne Freigaben: Öffentliche Schlüssel sehen nichts.
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bridge_heartbeat ENABLE ROW LEVEL SECURITY;
ALTER TABLE bridge_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE bridge_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE guard_log ENABLE ROW LEVEL SECURITY;
RESET search_path;
