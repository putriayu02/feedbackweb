import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatDistanceToNow } from '../lib/dateUtils';
import CatatanDetailModal from './CatatanDetailModal';

export default function CatatanCard({
  item,
  currentUserId,
  onEdit,
  initialLiked = false,
  initialCount = 0,
}) {
  const profile = item.profiles || {};
  const isOwner = item.user_id === currentUserId;

  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const avatarUrl =
    profile.avatar_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      profile.nama_lengkap || 'U'
    )}&background=6c63ff&color=fff&size=80`;

  const timeAgo = formatDistanceToNow(item.created_at);

  const handleLike = async (e) => {
    e.stopPropagation(); // jangan buka detail
    if (!currentUserId || likeLoading) return;

    const newLiked = !liked;
    const newCount = newLiked ? count + 1 : Math.max(0, count - 1);

    setLiked(newLiked);
    setCount(newCount);
    setLikeLoading(true);

    try {
      if (newLiked) {
        const { error } = await supabase
          .from('likes')
          .insert({ catatan_id: item.id, user_id: currentUserId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('catatan_id', item.id)
          .eq('user_id', currentUserId);
        if (error) throw error;
      }
    } catch (err) {
      console.error('Like error:', err);
      setLiked(!newLiked);
      setCount(count);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation(); // jangan buka detail
    onEdit(item);
  };

  return (
    <>
      <article
        className="catatan-card catatan-card--clickable"
        onClick={() => setShowDetail(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setShowDetail(true)}
        aria-label={`Buka catatan dari ${profile.nama_lengkap}`}
      >
        {/* Owner info */}
        <div className="card-owner">
          <img
            src={avatarUrl}
            alt={profile.nama_lengkap}
            className="card-avatar"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                profile.nama_lengkap || 'U'
              )}&background=6c63ff&color=fff&size=80`;
            }}
          />
          <div className="card-owner-info">
            <p className="card-owner-name">{profile.nama_lengkap}</p>
            <p className="card-owner-username">@{profile.username}</p>
          </div>
          {isOwner && (
            <button
              className="btn-edit"
              onClick={handleEditClick}
              title="Edit catatan ini"
            >
              ✏️ Edit
            </button>
          )}
        </div>

        {/* Content — dibatasi/truncated */}
        <div className="card-body">
          <div className="card-field">
            <span className="card-field-label">🏕️ Kesan Coding Camp</span>
            <p className="card-field-value card-field-clamp">{item.kesan_camp}</p>
          </div>

          <div className="card-field">
            <span className="card-field-label">👨‍🏫 Kesan untuk Fasilitator</span>
            <p className="card-field-value card-field-clamp">{item.kesan_fasil}</p>
          </div>

          <div className="card-field">
            <span className="card-field-label">⭐ Teman Paling Keren</span>
            <p className="card-field-value card-highlight">{item.teman_keren}</p>
          </div>

          {item.ig_akun && (
            <div className="card-field">
              <span className="card-field-label">📸 Instagram</span>
              <span className="card-ig-link">@{item.ig_akun.replace('@', '')}</span>
            </div>
          )}
        </div>

        {/* Hint lihat selengkapnya */}
        <div className="card-read-more">
          <span>Tap untuk lihat selengkapnya →</span>
        </div>

        {/* Footer: waktu + like */}
        <div className="card-footer">
          <span className="card-time">🕐 {timeAgo}</span>

          <button
            className={`btn-like ${liked ? 'btn-like--active' : ''} ${likeLoading ? 'btn-like--loading' : ''}`}
            onClick={handleLike}
            disabled={!currentUserId || likeLoading}
            title={liked ? 'Batalkan like' : 'Like catatan ini'}
            aria-label={`${liked ? 'Unlike' : 'Like'} — ${count} likes`}
          >
            <span className="like-icon">{liked ? '❤️' : '🤍'}</span>
            <span className="like-count">{count}</span>
          </button>
        </div>
      </article>

      {/* Detail popup */}
      {showDetail && (
        <CatatanDetailModal
          item={item}
          profile={profile}
          avatarUrl={avatarUrl}
          timeAgo={timeAgo}
          liked={liked}
          count={count}
          likeLoading={likeLoading}
          currentUserId={currentUserId}
          isOwner={isOwner}
          onLike={handleLike}
          onEdit={handleEditClick}
          onClose={() => setShowDetail(false)}
        />
      )}
    </>
  );
}
