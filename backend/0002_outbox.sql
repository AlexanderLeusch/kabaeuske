CREATE TABLE IF NOT EXISTS bridge_heartbeat (
  id INTEGER PRIMARY KEY CHECK(id=1),
  seen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS bridge_jobs (
  booking TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL,
  nonce TEXT NOT NULL,
  recipient TEXT NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Nur pseudonyme Kennungen zur Begrenzung und zur Vermeidung von Doppelversand.
CREATE TABLE IF NOT EXISTS bridge_history (
  booking TEXT PRIMARY KEY NOT NULL,
  recipient TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bridge_history_time ON bridge_history(created);

CREATE TRIGGER IF NOT EXISTS bridge_track AFTER INSERT ON bridge_jobs
BEGIN
  INSERT INTO bridge_history(booking,recipient,created)
  VALUES (NEW.booking,NEW.recipient,NEW.created);
END;

CREATE TRIGGER IF NOT EXISTS bridge_cancel AFTER DELETE ON bookings
BEGIN
  DELETE FROM bridge_jobs WHERE booking=OLD.id;
  DELETE FROM bridge_history WHERE booking=OLD.id AND created<=unixepoch()-600;
END;
