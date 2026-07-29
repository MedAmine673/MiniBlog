const express = require('express');
const pool = require('../db/pool');
const { requireAdmin } = require('./auth');

const router = express.Router();

// GET /api/posts -> list all posts (no auth needed, public)
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, title, content, created_at FROM posts ORDER BY created_at DESC'
  );
  res.json(rows);
});

// GET /api/posts/:id -> one post + its comments (public)
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const postResult = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  if (postResult.rows.length === 0) {
    return res.status(404).json({ error: 'post not found' });
  }
  const commentsResult = await pool.query(
    'SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at ASC',
    [id]
  );
  res.json({ ...postResult.rows[0], comments: commentsResult.rows });
});

// POST /api/posts -> create a post (admin only)
router.post('/', requireAdmin, async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'title and content are required' });
  }
  const { rows } = await pool.query(
    'INSERT INTO posts (title, content) VALUES ($1, $2) RETURNING *',
    [title, content]
  );
  res.status(201).json(rows[0]);
});

// POST /api/posts/:id/comments -> add a comment
// Public commenting is allowed here (typical blog behavior); flip to
// requireAdmin if you want ONLY the admin to be able to "reply".
router.post('/:id/comments', async (req, res) => {
  const { id } = req.params;
  const { author, content } = req.body;
  if (!author || !content) {
    return res.status(400).json({ error: 'author and content are required' });
  }

  const postCheck = await pool.query('SELECT id FROM posts WHERE id = $1', [id]);
  if (postCheck.rows.length === 0) {
    return res.status(404).json({ error: 'post not found' });
  }

  const { rows } = await pool.query(
    'INSERT INTO comments (post_id, author, content) VALUES ($1, $2, $3) RETURNING *',
    [id, author, content]
  );
  res.status(201).json(rows[0]);
});

module.exports = router;
