-- Noms de domaine personnels de smart links (ex. artiste.fr/<titre>), chacun réservé à un seul compte.
-- Attribution manuelle : INSERT INTO ml_domains (host, user_id) VALUES ('artiste.fr', '<id du compte>');
CREATE TABLE IF NOT EXISTS ml_domains (
  host TEXT PRIMARY KEY,      -- sans « www. »
  user_id TEXT NOT NULL
);
