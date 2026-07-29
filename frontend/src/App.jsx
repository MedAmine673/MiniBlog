import { Routes, Route, Link } from 'react-router-dom';
import PostList from './pages/PostList';
import PostDetail from './pages/PostDetail';
import NewPost from './pages/NewPost';
import Login from './pages/Login';
import './App.css';

function App() {
  const isLoggedIn = Boolean(localStorage.getItem('miniblog_token'));

  function logout() {
    localStorage.removeItem('miniblog_token');
    window.location.href = '/';
  }

  return (
    <div className="app">
      <nav>
        <Link to="/">MiniBlog</Link>
        <div className="nav-right">
          {isLoggedIn ? (
            <>
              <Link to="/new">New post</Link>
              <button onClick={logout}>Log out</button>
            </>
          ) : (
            <Link to="/login">Admin login</Link>
          )}
        </div>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<PostList />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/new" element={<NewPost />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
