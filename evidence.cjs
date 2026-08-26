const { getStore } = require('@netlify/blobs');
const INDICATOR_DATA = require('../../src/data/indicators.json');

const ADMIN_CODE = process.env.ADMIN_CODE || 'akreditasi2026';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

function normalize(v) {
  return (v || '').toString().trim();
}
function checkAdminCode(input) {
  return normalize(input) === normalize(ADMIN_CODE);
}

function json(statusCode, body) {
  return { statusCode, headers: JSON_HEADERS, body: JSON.stringify(body) };
}

function emptyEvidence() {
  const ev = {};
  for (const k of ['kp', 'kk', 'il']) {
    INDICATOR_DATA[k].butir.forEach((b) =>
      b.items.forEach((it) => {
        ev[it.code] = { skor: 0, buktiTersedia: '', buktiPerlu: '', lokasi: '', catatan: '', updatedAt: null };
      })
    );
  }
  return ev;
}

exports.handler = async (event) => {
  const schoolId = event.queryStringParameters && event.queryStringParameters.schoolId;
  const store = getStore('akreditasi-evidence');

  if (event.httpMethod === 'GET') {
    if (!schoolId) return json(400, { error: 'schoolId wajib diisi' });
    const data = await store.get(schoolId, { type: 'json' });
    return json(200, data || emptyEvidence());
  }

  if (event.httpMethod === 'PUT') {
    let body;
    try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'Body tidak valid' }); }
    const { schoolId: sid, evidence } = body;
    if (!sid || !evidence) return json(400, { error: 'schoolId dan evidence wajib diisi' });
    await store.setJSON(sid, evidence);
    return json(200, { ok: true });
  }

  if (event.httpMethod === 'DELETE') {
    let body;
    try { body = JSON.parse(event.body || '{}'); } catch (e) { body = {}; }
    const sid = schoolId || body.schoolId;
    const adminCode = (event.headers && (event.headers['x-admin-code'] || event.headers['X-Admin-Code'])) || body.adminCode;
    if (!checkAdminCode(adminCode)) return json(403, { error: 'Kode admin salah.' });
    if (!sid) return json(400, { error: 'schoolId wajib diisi' });
    const empty = emptyEvidence();
    await store.setJSON(sid, empty);
    return json(200, empty);
  }

  return json(405, { error: 'Metode tidak didukung' });
};
