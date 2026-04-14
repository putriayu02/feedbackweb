import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function CatatanModal({ editData, userId, onClose }) {
  const isEdit = !!editData;

  const [form, setForm] = useState({
    kesan_camp: editData?.kesan_camp || '',
    kesan_fasil: editData?.kesan_fasil || '',
    teman_keren: editData?.teman_keren || '',
    ig_akun: editData?.ig_akun || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // Verify ownership
        if (editData.user_id !== userId) {
          throw new Error('Kamu tidak bisa mengedit catatan orang lain.');
        }

        const { error: updateErr } = await supabase
          .from('catatan')
          .update({
            kesan_camp: form.kesan_camp,
            kesan_fasil: form.kesan_fasil,
            teman_keren: form.teman_keren,
            ig_akun: form.ig_akun,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editData.id);

        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await supabase.from('catatan').insert({
          user_id: userId,
          kesan_camp: form.kesan_camp,
          kesan_fasil: form.kesan_fasil,
          teman_keren: form.teman_keren,
          ig_akun: form.ig_akun,
        });

        if (insertErr) throw insertErr;
      }

      onClose(true); // refresh feed
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => onClose(false)}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isEdit ? '✏️ Edit Catatan' : '📝 Tulis Catatan Baru'}
          </h2>
          <button className="modal-close" onClick={() => onClose(false)}>
            ✕
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Kesan ikut Coding Camp</label>
            <textarea
              id="field-kesan-camp"
              name="kesan_camp"
              className="form-textarea"
              placeholder="Ceritakan kesanmu ikut Coding Camp..."
              value={form.kesan_camp}
              onChange={handleChange}
              required
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Kesan untuk Fasilitator</label>
            <textarea
              id="field-kesan-fasil"
              name="kesan_fasil"
              className="form-textarea"
              placeholder="Apa yang kamu rasakan tentang fasil kamu?"
              value={form.kesan_fasil}
              onChange={handleChange}
              required
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nama Teman yang Paling Keren</label>
            <input
              id="field-teman-keren"
              type="text"
              name="teman_keren"
              className="form-input"
              placeholder="Siapa teman paling keren menurut kamu?"
              value={form.teman_keren}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Akun Instagram</label>
            <div className="input-prefix-wrap">
              <span className="input-prefix">@</span>
              <input
                id="field-ig-akun"
                type="text"
                name="ig_akun"
                className="form-input form-input-prefixed"
                placeholder="username_instagram"
                value={form.ig_akun}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onClose(false)}
            >
              Batal
            </button>
            <button
              id="modal-submit"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner"></span>{' '}
                  {isEdit ? 'Menyimpan...' : 'Mengirim...'}
                </span>
              ) : isEdit ? (
                'Simpan Perubahan'
              ) : (
                'Kirim Catatan'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
