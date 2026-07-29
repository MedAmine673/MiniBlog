import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';

export default function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function loadPost() {
    api.getPost(id).then(setPost).catch((err) => setError(err.message));
  }

  useEffect(loadPost, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!author.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      await api.addComment(id, { author, content });
      setAuthor('');
      setContent('');
      loadPost();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (error) return <p className="error">Error: {error}</p>;
  if (!post) return <p>Loading…</p>;

  return (
    <div>
      <Link to="/">&larr; back to all posts</Link>
      <h1>{post.title}</h1>
      <p className="date">{new Date(post.created_at).toLocaleString()}</p>
      <p className="content">{post.content}</p>

      <h2>Comments ({post.comments.length})</h2>
      <ul className="comment-list">
        {post.comments.map((c) => (
          <li key={c.id}>
            <strong>{c.author}</strong>: {c.content}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="comment-form">
        <h3>Add a comment</h3>
        <input
          placeholder="Your name"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <textarea
          placeholder="Your comment"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Posting…' : 'Post comment'}
        </button>
      </form>
    </div>
  );
}
