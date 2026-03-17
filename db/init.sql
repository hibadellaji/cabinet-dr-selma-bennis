-- ============================================================
--  Cabinet Dr Selma Bennis – PostgreSQL Init Script
-- ============================================================

-- Create tables
CREATE TABLE IF NOT EXISTS appointments (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL,
  phone       VARCHAR(50)   NOT NULL,
  email       VARCHAR(255)  NOT NULL,
  date        DATE          NOT NULL,
  service     VARCHAR(100),
  message     TEXT,
  status      VARCHAR(50)   NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL,
  phone       VARCHAR(50),
  email       VARCHAR(255)  NOT NULL,
  subject     VARCHAR(255),
  message     TEXT          NOT NULL,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_appointments_date     ON appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_status   ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_email    ON appointments(email);
CREATE INDEX IF NOT EXISTS idx_messages_email        ON messages(email);
CREATE INDEX IF NOT EXISTS idx_messages_created_at   ON messages(created_at DESC);

-- Seed sample data
INSERT INTO appointments (name, phone, email, date, service, message, status) VALUES
  ('Karim Alaoui',   '+212 6 12 34 56 78', 'k.alaoui@email.com',  CURRENT_DATE + 2,  'bilan',       'Première consultation', 'pending'),
  ('Sara Fassi',     '+212 6 98 76 54 32', 's.fassi@email.com',   CURRENT_DATE + 5,  'blanchiment', 'Blanchiment complet',   'confirmed'),
  ('Mohamed Ould',   '+212 5 22 11 22 33', 'm.ould@email.com',    CURRENT_DATE + 1,  'urgence',     'Douleur aiguë gauche',  'pending'),
  ('Nadia Berrada',  '+212 6 55 44 33 22', 'n.berrada@email.com', CURRENT_DATE + 10, 'implant',     'Remplacement molaire',  'pending'),
  ('Youssef Tahiri', '+212 6 77 88 99 00', 'y.tahiri@email.com',  CURRENT_DATE + 7,  'orthodontie', 'Aligneurs adulte',      'confirmed')
ON CONFLICT DO NOTHING;

INSERT INTO messages (name, phone, email, subject, message) VALUES
  ('Leila Benhida', '+212 6 11 22 33 44', 'l.benhida@email.com', 'info',    'Bonjour, quels sont vos tarifs pour un implant dentaire ? Merci'),
  ('Ahmed Tazi',    NULL,                 'a.tazi@email.com',    'rdv',     'Je souhaite prendre rendez-vous pour mon fils de 10 ans pour un bilan.'),
  ('Houda Chakir',  '+212 6 99 00 11 22', 'h.chakir@email.com',  'urgence', 'J ai une douleur intense depuis hier soir, est-il possible d avoir un rendez-vous urgent demain ?')
ON CONFLICT DO NOTHING;
