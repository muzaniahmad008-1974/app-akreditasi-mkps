const { getStore } = require('@netlify/blobs');

const SCHOOL_SEED = [
  { id: 's1', name: 'SMPN 1 Jorong', npsn: '', kepsek: '', code: '1001' },
  { id: 's2', name: 'SMPN 1 Kintap', npsn: '', kepsek: '', code: '1002' },
  { id: 's3', name: 'SMPN 3 Panyipatan', npsn: '', kepsek: '', code: '1003' },
  { id: 's4', name: 'SMPN 1 Tambang Ulang', npsn: '', kepsek: '', code: '1004' },
  { id: 's5', name: 'SMPN 4 Bajuin', npsn: '', kepsek: '', code: '1005' },
  { id: 's6', name: 'SMPN 4 Pelaihari', npsn: '', kepsek: '', code: '1006' },
  { id: 's7', name: 'SMPN 5 Pelaihari', npsn: '', kepsek: '', code: '1007' },
  { id: 's8', name: 'SMPS IT Sirajul Huda', npsn: '', kepsek: '', code: '1008' },
  { id: 's9', name: 'SMPS Muhammadiyah', npsn: '', kepsek: '', code: '1009' },
  { id: 's10', name: 'SMP Tahfizh Bilingual Daarul Qur\u2019an Istiqomah', npsn: '', kepsek: '', code: '1010' },
];

const ADMIN_CODE = process.env.ADMIN_CODE || 'akreditasi2026';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Bersihkan spasi/enter tak sengaja di awal & akhir (sumber paling umum salah kode
// padahal terlihat identik) sebelum dibandingkan.
function normalize(v) {
  return (v || '').toString().trim();
}
function checkAdminCode(input) {
  return normalize(input) === normalize(ADMIN_CODE);
}

function json(statusCode, body) {
  return { statusCode, headers: JSON_HEADERS, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const store = getStore('akreditasi-schools');

  if (event.httpMethod === 'GET') {
    let list = await store.get('list', { type: 'json' });
    if (!list || !Array.isArray(list) || list.length === 0) {
      list = SCHOOL_SEED;
      await store.setJSON('list', list);
    }
    return json(200, list);
  }

  if (event.httpMethod === 'POST') {
    let body;
    try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'Body tidak valid' }); }
    const ok = checkAdminCode(body.adminCode);
    const usingDefault = normalize(ADMIN_CODE) === 'akreditasi2026';
    return json(ok ? 200 : 403, {
      ok,
      usingDefault,
      // Info aman untuk diagnosa (tidak membocorkan isi kode, hanya panjang karakter
      // setelah dibersihkan spasi) — membantu mendeteksi salah ketik/spasi tersembunyi.
      providedLength: normalize(body.adminCode).length,
      expectedLength: normalize(ADMIN_CODE).length,
    });
  }

  if (event.httpMethod === 'PUT') {
    let body;
    try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'Body tidak valid' }); }
    const { id, patch, adminCode, newSchool } = body;
    if (!checkAdminCode(adminCode)) return json(403, { error: 'Kode admin salah.' });

    let list = await store.get('list', { type: 'json' });
    if (!list) list = SCHOOL_SEED;

    if (newSchool) {
      if (!newSchool.name || !newSchool.name.trim()) return json(400, { error: 'Nama sekolah wajib diisi.' });
      if (!newSchool.code || !newSchool.code.trim()) return json(400, { error: 'Kode akses wajib diisi.' });
      if (list.some((s) => s.code === newSchool.code)) return json(409, { error: 'Kode akses ini sudah dipakai sekolah lain.' });
      const created = {
        id: 's' + Date.now(),
        name: newSchool.name.trim(),
        npsn: (newSchool.npsn || '').trim(),
        kepsek: (newSchool.kepsek || '').trim(),
        code: newSchool.code.trim(),
      };
      list.push(created);
      await store.setJSON('list', list);
      return json(200, { school: created, list });
    }

    if (!id || !patch) return json(400, { error: 'id dan patch wajib diisi' });
    const idx = list.findIndex((s) => s.id === id);
    if (idx === -1) return json(404, { error: 'Sekolah tidak ditemukan' });
    list[idx] = { ...list[idx], ...patch };
    await store.setJSON('list', list);
    return json(200, list[idx]);
  }

  return json(405, { error: 'Metode tidak didukung' });
};
