import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: '',
    nama_lengkap: '',
  });
  const [foto, setFoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const email = `${form.username}@internal`;

      // Register user
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: {
          data: {
            username: form.username,
            nama_lengkap: form.nama_lengkap,
          },
        },
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error('Registrasi gagal, coba lagi.');

      const userId = authData.user.id;

      // Upload foto profil if provided
      let avatar_url = null;
      if (foto) {
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(`${userId}/avatar.jpg`, foto, {
            upsert: true,
            contentType: foto.type,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(`${userId}/avatar.jpg`);

        avatar_url = urlData.publicUrl;
      }

      // Update profile with avatar_url
      if (avatar_url) {
        await supabase
          .from('profiles')
          .update({ avatar_url })
          .eq('id', userId);
      }

      // Sign out so user explicitly logs in
      await supabase.auth.signOut();

      navigate('/login', {
        state: { message: 'Registrasi berhasil! Silakan login.' },
      });
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat registrasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">✨</div>
          <h1 className="auth-title">Buat Akun Baru</h1>
          <p className="auth-subtitle">Bergabung di Coding Camp for CFS 10</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              id="reg-username"
              type="text"
              name="username"
              className="form-input"
              placeholder="contoh: ayuningtias"
              value={form.username}
              onChange={handleChange}
              required
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="reg-password"
              type="password"
              name="password"
              className="form-input"
              placeholder="Minimal 6 karakter"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nama Lengkap</label>
            <input
              id="reg-nama"
              type="text"
              name="nama_lengkap"
              className="form-input"
              placeholder="Nama lengkap kamu"
              value={form.nama_lengkap}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Foto Profil</label>
            <div className="avatar-upload-area">
              {preview ? (
                <img src={preview} alt="Preview" className="avatar-preview" />
              ) : (
                <div className="avatar-placeholder">
                  <span>📷</span>
                  <p>Klik untuk upload foto</p>
                </div>
              )}
              <input
                id="reg-foto"
                type="file"
                accept="image/*"
                className="avatar-input"
                onChange={handleFoto}
              />
            </div>
          </div>

          <button
            id="reg-submit"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading">
                <span className="spinner"></span> Mendaftar...
              </span>
            ) : (
              'Daftar Sekarang'
            )}
          </button>
        </form>

        <p className="auth-footer">
          Sudah punya akun?{' '}
          <Link to="/login" className="auth-link">
            Login di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
