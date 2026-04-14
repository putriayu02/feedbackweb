import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import Navbar from '../components/Navbar';
import CatatanCard from '../components/CatatanCard';
import CatatanModal from '../components/CatatanModal';

export default function FeedPage() {
  const { user } = useAuth();
  const [catatan, setCatatan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  const fetchCatatan = async () => {
    setLoading(true);
    try {
      // Step 1: Fetch all catatan
      const { data: catatanData, error: catatanError } = await supabase
        .from('catatan')
        .select('*')
        .order('created_at', { ascending: false });

      if (catatanError) {
        console.error('Error fetching catatan:', catatanError);
        setLoading(false);
        return;
      }

      if (!catatanData || catatanData.length === 0) {
        setCatatan([]);
        setLoading(false);
        return;
      }

      // Step 2: Fetch profiles for all unique user_ids
      const userIds = [...new Set(catatanData.map((c) => c.user_id))];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, nama_lengkap, avatar_url')
        .in('id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Step 3: Fetch semua likes untuk catatan-catatan ini
      const catatanIds = catatanData.map((c) => c.id);
      const { data: likesData } = await supabase
        .from('likes')
        .select('catatan_id, user_id')
        .in('catatan_id', catatanIds);

      // Step 4: Bangun map likes: catatan_id → { count, isLiked }
      const likesMap = {};
      (likesData || []).forEach((like) => {
        if (!likesMap[like.catatan_id]) {
          likesMap[like.catatan_id] = { count: 0, isLiked: false };
        }
        likesMap[like.catatan_id].count += 1;
        if (like.user_id === user?.id) {
          likesMap[like.catatan_id].isLiked = true;
        }
      });

      // Step 5: Merge profiles + likes ke catatan
      const profilesMap = {};
      (profilesData || []).forEach((p) => {
        profilesMap[p.id] = p;
      });

      const merged = catatanData.map((item) => ({
        ...item,
        profiles: profilesMap[item.user_id] || null,
        likesCount: likesMap[item.id]?.count ?? 0,
        isLiked: likesMap[item.id]?.isLiked ?? false,
      }));

      setCatatan(merged);
    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatatan();
  }, []);

  const handleEdit = (item) => {
    setEditData(item);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditData(null);
    setShowModal(true);
  };

  const handleModalClose = (refresh) => {
    setShowModal(false);
    setEditData(null);
    if (refresh) fetchCatatan();
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="feed-header">
          <div className="feed-header-text">
            <h1 className="feed-title">✨ Kesan &amp; Pesan</h1>
            <p className="feed-subtitle">
              Coding Camp for CFS 10 — Ceritakan pengalamanmu!
            </p>
          </div>
          <button
            id="btn-add-catatan"
            className="btn btn-primary btn-add"
            onClick={handleAdd}
          >
            + Tulis Catatan
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner spinner-lg"></div>
            <p>Memuat catatan...</p>
          </div>
        ) : catatan.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📝</span>
            <h2>Belum ada catatan</h2>
            <p>Jadilah yang pertama menulis kesan &amp; pesanmu!</p>
            <button className="btn btn-primary" onClick={handleAdd}>
              Tulis Sekarang
            </button>
          </div>
        ) : (
          <div className="catatan-grid">
            {catatan.map((item) => (
              <CatatanCard
                key={item.id}
                item={item}
                currentUserId={user?.id}
                onEdit={handleEdit}
                initialLiked={item.isLiked}
                initialCount={item.likesCount}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <CatatanModal
          editData={editData}
          userId={user?.id}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
