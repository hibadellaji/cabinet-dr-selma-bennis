const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'dental_clinic',
  user: process.env.DB_USER || 'dental_user',
  password: process.env.DB_PASSWORD || 'password',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        service VARCHAR(100),
        message TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255),
        message TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Seed example data if tables are empty
    const { rows: apptRows } = await client.query('SELECT COUNT(*) FROM appointments');
    if (parseInt(apptRows[0].count) === 0) {
      await client.query(`
        INSERT INTO appointments (name, phone, email, date, service, message) VALUES
        ('Karim Alaoui', '+212 6 12 34 56 78', 'k.alaoui@email.com', NOW() + INTERVAL '2 days', 'bilan', 'Première consultation'),
        ('Sara Fassi', '+212 6 98 76 54 32', 's.fassi@email.com', NOW() + INTERVAL '5 days', 'blanchiment', 'Souhaite un blanchiment'),
        ('Mohamed Ould', '+212 5 22 11 22 33', 'm.ould@email.com', NOW() + INTERVAL '1 day', 'urgence', 'Douleur aiguë molaire gauche');
      `);
    }

    const { rows: msgRows } = await client.query('SELECT COUNT(*) FROM messages');
    if (parseInt(msgRows[0].count) === 0) {
      await client.query(`
        INSERT INTO messages (name, email, subject, message) VALUES
        ('Leila Benhida', 'l.benhida@email.com', 'info', 'Bonjour, quels sont vos tarifs pour un implant dentaire ?'),
        ('Ahmed Tazi', 'a.tazi@email.com', 'rdv', 'Je souhaite prendre rendez-vous pour mon fils de 10 ans.');
      `);
    }

    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Error initializing database:', err.message);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
