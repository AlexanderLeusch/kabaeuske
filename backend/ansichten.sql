-- Lesbare Ansichten der Buchungen, gesamt und je Spielwochenende.
-- Im SQL-Editor von Supabase ausführen, Wiederholung schadet nicht. Vorher muss supabase.sql gelaufen sein.
-- Ansichten speichern nichts. Sie zeigen immer den aktuellen Stand der Tabelle bookings.
-- security_invoker: Es gelten die Rechte dessen, der liest. Öffentliche Schlüssel sehen weiterhin nichts.
CREATE OR REPLACE VIEW kabaeuske.alle_buchungen WITH (security_invoker = true) AS
SELECT b.show_id AS "Vorstellung",
  date_trunc('second', to_timestamp(b.created) AT TIME ZONE 'Europe/Berlin') AS "Gebucht am",
  coalesce(t.j->>'booker', b.name) AS "Gebucht von",
  coalesce((t.j->>'size')::integer, 1) AS "Personen",
  b.name AS "Gast",
  CASE WHEN b.seat IS NULL THEN substring(t.j->>'note' FROM '^Wünsche: Bereich (Parkett|Empore [123])')
    WHEN split_part(b.seat, '-', 1)::integer <= 5 THEN 'Parkett'
    WHEN split_part(b.seat, '-', 1)::integer <= 10 THEN 'Empore 1'
    WHEN split_part(b.seat, '-', 1)::integer <= 14 THEN 'Empore 2'
    ELSE 'Empore 3' END AS "Bereich",
  b.seat AS "Tisch und Platz",
  t.j->>'note' AS "Wünsche und Hinweis"
FROM kabaeuske.bookings b
-- Einzelne Tickets ohne Angaben tragen statt JSON nur einen kurzen Text.
CROSS JOIN LATERAL (SELECT CASE WHEN b.terms LIKE '{%' THEN b.terms::jsonb END AS j) t
ORDER BY b.show_id, b.created, b.id;

CREATE OR REPLACE VIEW kabaeuske.woche_1_25_bis_28_september WITH (security_invoker = true) AS
  SELECT * FROM kabaeuske.alle_buchungen WHERE "Vorstellung" BETWEEN '2026-09-25' AND '2026-09-28';
CREATE OR REPLACE VIEW kabaeuske.woche_2_02_bis_04_oktober WITH (security_invoker = true) AS
  SELECT * FROM kabaeuske.alle_buchungen WHERE "Vorstellung" BETWEEN '2026-10-02' AND '2026-10-04';
CREATE OR REPLACE VIEW kabaeuske.woche_3_08_bis_11_oktober WITH (security_invoker = true) AS
  SELECT * FROM kabaeuske.alle_buchungen WHERE "Vorstellung" BETWEEN '2026-10-08' AND '2026-10-11';
CREATE OR REPLACE VIEW kabaeuske.woche_4_15_bis_18_oktober WITH (security_invoker = true) AS
  SELECT * FROM kabaeuske.alle_buchungen WHERE "Vorstellung" BETWEEN '2026-10-15' AND '2026-10-18';
