import { useState } from 'react';

function AuthForm({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const credentials = { username: username.trim(), password };

    try {
      if (mode === 'login') {
        await onLogin(credentials);
      } else {
        await onRegister(credentials);
      }
      setUsername('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    }
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2>{mode === 'login' ? 'Login' : 'Registrasi'}</h2>
        <p>
          {mode === 'login'
            ? 'Masuk untuk menambah, mengubah, atau menghapus anime.'
            : 'Buat akun baru dengan username dan password.'}
        </p>
      </div>

      <form className="anime-form" onSubmit={handleSubmit}>
        {error && <div className="form-error-alert">{error}</div>}

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="auth-username">Username</label>
            <input
              type="text"
              id="auth-username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              type="password"
              id="auth-password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            style={{ marginRight: '8px' }}
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Belum punya akun? Registrasi' : 'Sudah punya akun? Login'}
          </button>
          <button type="submit" className="btn-submit">
            {mode === 'login' ? 'Login' : 'Registrasi'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AuthForm;
