import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { api } from '../api/client';

export default function NewPost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('miniblog_token'));

  if (!isLoggedIn) return <Navigate to="/login" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    try {
      const post = await api.createPost({ title, content });
      navigate(`/posts/${post.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>New post</h1>
      <form onSubmit={handleSubmit} className="new-post-form">
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea
          placeholder="Write your post…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={10}
        />
        <button type="submit">Publish</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
