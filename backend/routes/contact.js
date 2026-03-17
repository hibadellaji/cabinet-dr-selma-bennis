const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const router = express.Router();

const contactValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Le nom est obligatoire.')
    .isLength({ min: 2, max: 255 }).withMessage('Le nom doit contenir entre 2 et 255 caractères.'),
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est obligatoire.')
    .isEmail().withMessage('Adresse email invalide.')
    .normalizeEmail(),
  body('phone').optional().trim().isLength({ max: 50 }),
  body('subject').optional().trim().isLength({ max: 255 }),
  body('message')
    .trim()
    .notEmpty().withMessage('Le message est obligatoire.')
    .isLength({ min: 10, max: 2000 }).withMessage('Le message doit contenir entre 10 et 2000 caractères.'),
];

// POST /contact - Send message
router.post('/', contactValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Données invalides.',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }

  const { name, phone, email, subject, message } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO messages (name, phone, email, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, phone || null, email, subject || null, message]
    );

    console.log(`✉️  New message from: ${name} <${email}>`);

    return res.status(201).json({
      success: true,
      message: 'Votre message a bien été envoyé. Nous vous répondrons dans les plus brefs délais.',
      data: { id: result.rows[0].id },
    });
  } catch (err) {
    console.error('Error saving message:', err);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur. Veuillez réessayer plus tard.',
    });
  }
});

// GET /contact - List messages (admin)
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM messages ORDER BY created_at DESC'
    );
    return res.json(rows);
  } catch (err) {
    console.error('Error fetching messages:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

// DELETE /contact/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (isNaN(parseInt(id))) {
    return res.status(400).json({ success: false, message: 'ID invalide.' });
  }
  try {
    const result = await pool.query(
      'DELETE FROM messages WHERE id = $1 RETURNING id',
      [parseInt(id)]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Message non trouvé.' });
    }
    return res.json({ success: true, message: 'Message supprimé.' });
  } catch (err) {
    console.error('Error deleting message:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

module.exports = router;
