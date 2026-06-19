const express = require('express');
const { pool } = require('../config/database');
const { recordValidation, idValidation } = require('../middleware/validation');

const router = express.Router();

// GET /records — with search & filter
router.get('/', async (req, res) => {
  try {
    const { search, status, category_id, priority, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = [];
    let params = [];
    let idx = 1;

    if (search) {
      conditions.push(`(r.name ILIKE $${idx} OR r.id::TEXT = $${idx + 1})`);
      params.push(`%${search}%`, search);
      idx += 2;
    }
    if (status) {
      conditions.push(`r.status = $${idx}`);
      params.push(status);
      idx++;
    }
    if (category_id) {
      conditions.push(`r.category_id = $${idx}`);
      params.push(parseInt(category_id));
      idx++;
    }
    if (priority) {
      conditions.push(`r.priority = $${idx}`);
      params.push(priority);
      idx++;
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM records r ${where}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT r.id, r.name, r.description, r.status, r.priority, r.assigned_to,
              r.due_date, r.created_at, r.updated_at,
              c.id as category_id, c.name as category_name, c.color as category_color
       FROM records r
       LEFT JOIN categories c ON r.category_id = c.id
       ${where}
       ORDER BY r.created_at DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    console.error('GET /records error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch records.' });
  }
});

// GET /records/:id
router.get('/:id', idValidation, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, c.name as category_name, c.color as category_color
       FROM records r LEFT JOIN categories c ON r.category_id = c.id
       WHERE r.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch record.' });
  }
});

// POST /records
router.post('/', recordValidation, async (req, res) => {
  try {
    const { name, description, status = 'pending', category_id, priority = 'medium', assigned_to, due_date } = req.body;
    const result = await pool.query(
      `INSERT INTO records (name, description, status, category_id, priority, assigned_to, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, description || null, status, category_id || null, priority, assigned_to || null, due_date || null]
    );
    res.status(201).json({ success: true, message: 'Record created.', data: result.rows[0] });
  } catch (err) {
    console.error('POST /records error:', err);
    res.status(500).json({ success: false, message: 'Failed to create record.' });
  }
});

// PUT /records/:id
router.put('/:id', idValidation, recordValidation, async (req, res) => {
  try {
    const { name, description, status, category_id, priority, assigned_to, due_date } = req.body;
    const result = await pool.query(
      `UPDATE records SET name=$1, description=$2, status=$3, category_id=$4,
       priority=$5, assigned_to=$6, due_date=$7 WHERE id=$8 RETURNING *`,
      [name, description || null, status, category_id || null, priority, assigned_to || null, due_date || null, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.json({ success: true, message: 'Record updated.', data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update record.' });
  }
});

// DELETE /records/:id
router.delete('/:id', idValidation, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM records WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.json({ success: true, message: 'Record deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete record.' });
  }
});

module.exports = router;
