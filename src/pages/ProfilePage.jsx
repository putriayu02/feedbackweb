import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import Navbar from '../components/Navbar';
import CatatanCard from '../components/CatatanCard';
import CatatanModal from '../components/CatatanModal';

export default function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [catatan, setCatatan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editCatatan, setEditCatatan] = useState(null);
  const [showCatatanModal, setShowCatatanModal] = useState(false);

  // Edit profile state
  const [editNama, setEditNama] = useState('');
  const [editFoto, setEditFoto] = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) console.error('Profile error:', profileError);
      if (profileData) {
        setProfile(profileData);
        setEditNama(profileData.nama_lengkap || '');
      }

      // Fetch catatan milik user ini (tanpa join)
      const { data: catatanData, error: catatanError } = await supabase
        .from('catatan')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (catatanError) {
        console.error('Catatan error:', catatanError);
      } else {
        const catatanList = catatanData || [];

        // Fetch likes untuk catatan milik user ini
        let likesMap = {};
        if (catatanList.length > 0) {
          const catatanIds = catatanList.map((c) => c.id);
          const { data: likesData } = await supabase
            .from('likes')
            .select('catatan_id, user_id')
            .in('catatan_id', catatanIds);

          (likesData || []).forEach((like) => {
            if (!likesMap[like.catatan_id]) {
              likesMap[like.catatan_id] = { count: 0, isLiked: false };
            }
            likesMap[like.catatan_id].count += 1;
            if (like.user_id === user.id) {
              likesMap[like.catatan_id].isLiked = true;
            }
          });
        }

        // Merge profile + likes ke setiap catatan
        const merged = catatanList.map((item) => ({
          ...item,
          profiles: profileData || null,
          likesCount: likesMap[item.id]?.count ?? 0,
          isLiked: likesMap[item.id]?.isLiked ?? false,
        }));
        setCatatan(merged);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditFoto(file);
      setEditPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileLoading(true);
    try {
      let avatar_url = profile?.avatar_url;

      if (editFoto) {
        const { error: uploadErr } = await supabase.storage
          .from('avatars')
          .upload(`${user.id}/avatar.jpg`, editFoto, {
            upsert: true,
            contentType: editFoto.type,
          });
        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(`${user.id}/avatar.jpg`);

        avatar_url = urlData.publicUrl + '?v=' + Date.now();
      }

      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ nama_lengkap: editNama, avatar_url })
        .eq('id', user.id);

      if (updateErr) throw updateErr;

      setShowEditProfile(false);
      fetchData();
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleEditCatatan = (item) => {
    setEditCatatan(item);
    setShowCatatanModal(true);
  };

  const handleCatatanClose = (refresh) => {
    setShowCatatanModal(false);
    setEditCatatan(null);
    if (refresh) fetchData();
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Navbar />
        <div className="loading-state">
          <div className="spinner spinner-lg"></div>
          <p>Memuat profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-avatar-wrap">
            <img
              src={
                profile?.avatar_url ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.nama_lengkap || 'U')}&background=6c63ff&color=fff&size=120`
              }
              alt={profile?.nama_lengkap}
              className="profile-avatar-lg"
            />
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{profile?.nama_lengkap}</h1>
            <p className="profile-username">@{profile?.username}</p>
            <p className="profile-count">
              {catatan.length} catatan
            </p>
          </div>
          <button
            id="btn-edit-profile"
            className="btn btn-outline"
            onClick={() => setShowEditProfile(true)}
          >
            ✏️ Edit Profil
          </button>
        </div>

        {/* Edit Profile Modal */}
        {showEditProfile && (
          <div className="modal-overlay" onClick={() => setShowEditProfile(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Edit Profil</h2>
                <button
                  className="modal-close"
                  onClick={() => setShowEditProfile(false)}
                >
                  ✕
                </button>
              </div>
              {profileError && (
                <div className="alert alert-error">{profileError}</div>
              )}
              <form onSubmit={handleSaveProfile} className="modal-form">
                <div className="form-group">
                  <label className="form-label">Foto Profil</label>
                  <div className="avatar-upload-area">
                    <img
                      src={
                        editPreview ||
                        profile?.avatar_url ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          profile?.nama_lengkap || 'U'
                        )}&background=6c63ff&color=fff&size=120`
                      }
                      alt="preview"
                      className="avatar-preview"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      className="avatar-input"
                      onChange={handleFotoChange}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editNama}
                    onChange={(e) => setEditNama(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-input form-input-disabled"
                    value={profile?.username}
                    disabled
                  />
                  <span className="form-hint">Username tidak dapat diubah</span>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={profileLoading}
                >
                  {profileLoading ? (
                    <span className="btn-loading">
                      <span className="spinner"></span> Menyimpan...
                    </span>
                  ) : (
                    'Simpan Perubahan'
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* User's Notes */}
        <div className="section-header">
          <h2 className="section-title">Catatan Saya</h2>
        </div>

        {catatan.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📝</span>
            <h2>Belum ada catatan</h2>
            <p>Tulis kesan &amp; pesanmu di halaman feed!</p>
          </div>
        ) : (
          <div className="catatan-grid">
            {catatan.map((item) => (
              <CatatanCard
                key={item.id}
                item={item}
                currentUserId={user?.id}
                onEdit={handleEditCatatan}
                initialLiked={item.isLiked}
                initialCount={item.likesCount}
              />
            ))}
          </div>
        )}
      </main>

      {showCatatanModal && (
        <CatatanModal
          editData={editCatatan}
          userId={user?.id}
          onClose={handleCatatanClose}
        />
      )}
    </div>
  );
}
