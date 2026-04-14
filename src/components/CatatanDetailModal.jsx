import { useEffect } from 'react';

export default function CatatanDetailModal({
  item,
  profile,
  avatarUrl,
  timeAgo,
  liked,
  count,
  likeLoading,
  currentUserId,
  isOwner,
  onLike,
  onEdit,
  onClose,
}) {
  // Tutup dengan tombol Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    // Cegah scroll body saat popup terbuka
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const igHandle = item.ig_akun?.replace('@', '');

  return (
    <div
      className="detail-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Detail catatan"
    >
      <div
        className="detail-box"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header profil ── */}
        <div className="detail-header">
          <div className="detail-owner">
            <img
              src={avatarUrl}
              alt={profile.nama_lengkap}
              className="detail-avatar"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  profile.nama_lengkap || 'U'
                )}&background=6c63ff&color=fff&size=80`;
              }}
            />
            <div>
              <p className="detail-owner-name">{profile.nama_lengkap}</p>
              <p className="detail-owner-username">@{profile.username}</p>
            </div>
          </div>

          <div className="detail-header-actions">
            {isOwner && (
              <button
                className="btn-edit"
                onClick={(e) => { onEdit(e); onClose(); }}
                title="Edit catatan ini"
              >
                ✏️ Edit
              </button>
            )}
            <button
              className="detail-close"
              onClick={onClose}
              aria-label="Tutup"
            >
              ✕
            </button>
          </div>
        </div>

        {/* ── Konten lengkap ── */}
        <div className="detail-body">
          <div className="detail-section">
            <div className="detail-section-icon">🏕️</div>
            <div className="detail-section-content">
              <span className="detail-section-label">Kesan ikut Coding Camp</span>
              <p className="detail-section-text">{item.kesan_camp}</p>
            </div>
          </div>

          <div className="detail-divider" />

          <div className="detail-section">
            <div className="detail-section-icon">👨‍🏫</div>
            <div className="detail-section-content">
              <span className="detail-section-label">Kesan untuk Fasilitator</span>
              <p className="detail-section-text">{item.kesan_fasil}</p>
            </div>
          </div>

          <div className="detail-divider" />

          <div className="detail-row-group">
            <div className="detail-row-item">
              <span className="detail-row-label">⭐ Teman Paling Keren</span>
              <span className="detail-row-value detail-row-highlight">
                {item.teman_keren}
              </span>
            </div>

            {igHandle && (
              <div className="detail-row-item">
                <span className="detail-row-label">📸 Instagram</span>
                <a
                  href={`https://instagram.com/${igHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-ig-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  @{igHandle} ↗
                </a>
              </div>
            )}
          </div>
        </div>

        {/* ── Footer: like + waktu ── */}
        <div className="detail-footer">
          <button
            className={`btn-like btn-like--lg ${liked ? 'btn-like--active' : ''} ${likeLoading ? 'btn-like--loading' : ''}`}
            onClick={onLike}
            disabled={!currentUserId || likeLoading}
            title={liked ? 'Batalkan like' : 'Like catatan ini'}
          >
            <span className="like-icon">{liked ? '❤️' : '🤍'}</span>
            <span className="like-count">{count} suka</span>
          </button>

          <span className="detail-time">🕐 {timeAgo}</span>
        </div>
      </div>
    </div>
  );
}
