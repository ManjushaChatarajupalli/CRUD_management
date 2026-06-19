const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

// GET /dashboard/analytics
router.get('/analytics', async (req, res) => {
  try {
    // Summary counts
    const summary = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'active') AS active,
        COUNT(*) FILTER (WHERE status = 'completed') AS completed,
        COUNT(*) FILTER (WHERE status = 'pending') AS pending
      FROM records
    `);

    // Category distribution
    const byCategory = await pool.query(`
      SELECT c.name AS category, c.color, COUNT(r.id) AS count
      FROM categories c
      LEFT JOIN records r ON r.category_id = c.id
      GROUP BY c.id, c.name, c.color
      ORDER BY count DESC
    `);

    // Status distribution
    const byStatus = await pool.query(`
      SELECT status, COUNT(*) AS count FROM records GROUP BY status
    `);

    // Monthly trend (last 6 months)
    const monthly = await pool.query(`
      SELECT TO_CHAR(created_at, 'Mon YYYY') AS month,
             DATE_TRUNC('month', created_at) AS month_date,
             COUNT(*) AS count
      FROM records
      WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY month, month_date
      ORDER BY month_date ASC
    `);

    // Priority distribution
    const byPriority = await pool.query(`
      SELECT priority, COUNT(*) AS count FROM records GROUP BY priority
    `);

    res.json({
      success: true,
      data: {
        summary: summary.rows[0],
        by_category: byCategory.rows,
        by_status: byStatus.rows,
        monthly_trend: monthly.rows,
        by_priority: byPriority.rows,
      },
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
});

// GET /categories
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
});

module.exports = router;
