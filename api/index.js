require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const postsRouter = require('./routes/posts');
const { router: authRouter } = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
app.use('/api/posts', postsRouter);

// The Dockerfile builds the React app into ./public and copies it here.
// This block only finds files in local dev if you've run `npm run build`
// in frontend/ and copied dist/ to api/public — normally this only matters
// inside the container. Locally you'll run the frontend separately with
// `npm run dev` (see Step 3).
const staticDir = path.join(__dirname, 'public');
app.use(express.static(staticDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(staticDir, 'index.html'), (err) => {
    if (err) next();
  });
});

// Basic error handler so a thrown error doesn't crash the whole process
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

app.listen(PORT, () => {
  console.log(`MiniBlog API listening on port ${PORT}`);
});
