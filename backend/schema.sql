CREATE TABLE bookings (
 id TEXT PRIMARY KEY NOT NULL,
 name TEXT NOT NULL,
 show_id TEXT NOT NULL, seat TEXT,
 created INTEGER DEFAULT (unixepoch()) NOT NULL, UNIQUE(show_id,seat)
);
