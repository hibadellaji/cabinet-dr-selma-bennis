const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const router = express.Router();

// Validation rules for appointments
const appointmentValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Le nom est obligatoire.')
    .isLength({ min: 2, max: 255 }).withMessage('Le nom doit contenir entre 2 et 255 caractères.'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Le numéro de téléphone est obligatoire.')
    .matches(/^[\d\s\+\-\(\)]{8,20}$/).withMessage('Numéro de téléphone invalide.'),
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est obligatoire.')
    .isEmail().withMessage('Adresse email invalide.')
    .normalizeEmail(),
  body('date')
    .notEmpty().withMessage('La date est obligatoire.')
    .isDate().withMessage('Format de date invalide.')
    .custom((value) => {
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) throw new Error('La date doit être dans le futur.');
      return true;
    }),
  body('service').optional().trim().isLength({ max: 100 }),
  body('message').optional().trim().isLength({ max: 1000 }).withMessage('Le message ne doit pas dépasser 1000 caractères.'),
];

// POST /appointments - Create appointment
router.post('/', appointmentValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Données invalides.',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }

  const { name, phone, email, date, service, message } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO appointments (name, phone, email, date, service, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, phone, email, date, service || null, message || null]
    );

    const appointment = result.rows[0];
    console.log(`📅 New appointment: ${name} on ${date}`);

    return res.status(201).json({
      success: true,
      message: 'Votre demande de rendez-vous a été enregistrée. Nous vous contacterons sous 24h.',
      data: {
        id: appointment.id,
        name: appointment.name,
        date: appointment.date,
        service: appointment.service,
      },
    });
  } catch (err) {
    console.error('Error creating appointment:', err);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur. Veuillez réessayer plus tard.',
    });
  }
});

// GET /appointments - List all appointments (admin)
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM appointments ORDER BY created_at DESC'
    );
    return res.json(rows);
  } catch (err) {
    console.error('Error fetching appointments:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

// DELETE /appointments/:id - Delete appointment (admin)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (isNaN(parseInt(id))) {
    return res.status(400).json({ success: false, message: 'ID invalide.' });
  }
  try {
    const result = await pool.query(
      'DELETE FROM appointments WHERE id = $1 RETURNING id',
      [parseInt(id)]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Rendez-vous non trouvé.' });
    }
    return res.json({ success: true, message: 'Rendez-vous supprimé.' });
  } catch (err) {
    console.error('Error deleting appointment:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

// PATCH /appointments/:id/status - Update status
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Statut invalide.' });
  }
  try {
    const result = await pool.query(
      'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *',
      [status, parseInt(id)]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Rendez-vous non trouvé.' });
    }
    return res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error updating appointment:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

module.exports = router;
