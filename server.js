'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const {
  db,
  DB_PATH,
  FACULTIES,
  REWARD_CATALOG,
  MISSIONS,
  hashPassword,
  verifyPassword,
  normalizeIdentifier,
  getNowLabel,
  generateUniqueStudentCode,
  createSession,
  getUserBySessionToken,
  deleteSession,
  buildUserState,
  buildAdminPayload,
  recordDepositInDb,
  resetDemoDatabase
} = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const COOKIE_NAME = 'setorpoin_sid';

const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'application/javascript; charset=utf-8' }
};

/* =========================================================
   HTTP & COOKIE HELPERS
   ========================================================= */
function parseCookies(req) {
  const header = req.headers.cookie || '';
  const result = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function makeSessionCookie(token) {
  const maxAge = 7 * 24 * 60 * 60;
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

function makeClearCookie() {
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Payload terlalu besar.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (_err) {
        reject(new Error('Format JSON tidak valid.'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthenticatedUser(req) {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  if (!token) return { token: null, user: null };
  const user = getUserBySessionToken(token);
  return { token, user };
}

function buildAuthResponse(userRow) {
  const state = buildUserState(userRow);
  const response = { authenticated: true, state };
  if (userRow.role === 'admin') {
    response.adminData = buildAdminPayload();
  }
  return response;
}

/* =========================================================
   API ROUTE HANDLER
   ========================================================= */
async function handleApi(req, res, pathname) {
  const method = req.method.toUpperCase();

  // 1. GET /api/auth/me
  if (method === 'GET' && pathname === '/api/auth/me') {
    const { user } = getAuthenticatedUser(req);
    if (!user) {
      return sendJson(res, 200, { authenticated: false });
    }
    return sendJson(res, 200, buildAuthResponse(user));
  }

  // 2. POST /api/auth/register (Mahasiswa ONLY)
  if (method === 'POST' && pathname === '/api/auth/register') {
    const body = await readJsonBody(req);
    const loginMethod = body.loginMethod === 'wa' ? 'wa' : 'email';
    const rawIdentifier = String(body.identifier || '').trim();
    const name = String(body.name || '').trim();
    const facultyId = FACULTIES[body.facultyId] ? body.facultyId : 'feb';
    const password = String(body.password || '');

    if (!name || name.length < 2) {
      return sendJson(res, 400, { error: 'Masukkan nama lengkap minimal 2 karakter.' });
    }
    if (!rawIdentifier) {
      return sendJson(res, 400, {
        error: loginMethod === 'wa'
          ? 'Masukkan nomor WhatsApp aktif Anda.'
          : 'Masukkan email kampus Anda.'
      });
    }
    if (loginMethod === 'email' && !rawIdentifier.includes('@')) {
      return sendJson(res, 400, { error: 'Format email belum valid (contoh: nama@mahasiswa.ac.id).' });
    }
    if (loginMethod === 'wa' && rawIdentifier.replace(/\D/g, '').length < 9) {
      return sendJson(res, 400, { error: 'Nomor WhatsApp minimal 9 digit angka.' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { error: 'Password minimal 6 karakter.' });
    }

    const identifier = normalizeIdentifier(rawIdentifier, loginMethod);
    const existing = db.prepare('SELECT id FROM users WHERE identifier = ?').get(identifier);
    if (existing) {
      return sendJson(res, 409, { error: 'Email / nomor WhatsApp ini sudah terdaftar. Silakan masuk.' });
    }

    const studentCode = generateUniqueStudentCode();
    const passwordHash = hashPassword(password);

    // Role is ALWAYS hardcoded to 'student' on public registration
    const info = db.prepare(`
      INSERT INTO users (
        student_code, name, identifier, login_method, password_hash, role, faculty_id,
        points, streak_weeks, weekly_kg, total_kg, merchant_redemptions_count
      ) VALUES (?, ?, ?, ?, ?, 'student', ?, 0, 1, 0, 0, 0)
    `).run(studentCode, name, identifier, loginMethod, passwordHash, facultyId);

    const newUserId = Number(info.lastInsertRowid);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(newUserId);
    const token = createSession(newUserId);

    return sendJson(res, 201, buildAuthResponse(userRow), {
      'Set-Cookie': makeSessionCookie(token)
    });
  }

  // 3. POST /api/auth/login (Mahasiswa atau Admin)
  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(req);
    const rawIdentifier = String(body.identifier || '').trim();
    const password = String(body.password || '');

    if (!rawIdentifier || !password) {
      return sendJson(res, 400, { error: 'Masukkan email/WhatsApp dan password Anda.' });
    }

    const normalizedEmail = rawIdentifier.toLowerCase();
    const normalizedWa = rawIdentifier.replace(/[^\d]/g, '');

    let userRow = db.prepare('SELECT * FROM users WHERE identifier = ?').get(normalizedEmail);
    if (!userRow && normalizedWa.length >= 9) {
      userRow = db.prepare('SELECT * FROM users WHERE identifier = ?').get(normalizedWa);
    }

    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return sendJson(res, 401, { error: 'Email/WhatsApp atau password salah.' });
    }

    const token = createSession(userRow.id);
    return sendJson(res, 200, buildAuthResponse(userRow), {
      'Set-Cookie': makeSessionCookie(token)
    });
  }

  // 4. POST /api/auth/logout
  if (method === 'POST' && pathname === '/api/auth/logout') {
    const { token } = getAuthenticatedUser(req);
    deleteSession(token);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': makeClearCookie() });
  }

  // ---- Protected routes below require active session ----
  const { user } = getAuthenticatedUser(req);
  if (!user) {
    return sendJson(res, 401, { error: 'Sesi tidak ditemukan. Silakan login terlebih dahulu.' });
  }

  // 5. GET /api/state
  if (method === 'GET' && pathname === '/api/state') {
    return sendJson(res, 200, buildAuthResponse(user));
  }

  // 6. POST /api/schedules
  if (method === 'POST' && pathname === '/api/schedules') {
    const body = await readJsonBody(req);
    const category = ['kardus', 'plastik', 'kertas'].includes(body.category) ? body.category : null;
    const weight = Number(body.weight);
    const dropPoint = String(body.dropPoint || '').trim();
    const schedule = String(body.schedule || '').trim();

    if (!category) return sendJson(res, 400, { error: 'Kategori sampah tidak valid.' });
    if (!Number.isFinite(weight) || weight < 0.2 || weight > 50) {
      return sendJson(res, 400, { error: 'Perkiraan berat harus antara 0,2 kg sampai 50 kg.' });
    }
    if (!dropPoint || !schedule) {
      return sendJson(res, 400, { error: 'Pilih lokasi pos dan jadwal setor.' });
    }

    const scheduleCode = `SCH-${Math.floor(300 + Math.random() * 699)}`;
    db.prepare(`
      INSERT INTO scheduled_deposits (
        schedule_code, user_id, category, weight, drop_point, schedule_slot, created_label
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(scheduleCode, user.id, category, Math.round(weight * 100) / 100, dropPoint, schedule, getNowLabel());

    const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    return sendJson(res, 201, {
      scheduleId: scheduleCode,
      ...buildAuthResponse(freshUser)
    });
  }

  // 7. POST /api/deposits/simulate (Student self-demo / complete schedule)
  if (method === 'POST' && pathname === '/api/deposits/simulate') {
    const body = await readJsonBody(req);
    const category = body.category || 'kardus';
    const weight = Number(body.weight) || 2.0;
    const dropPoint = String(body.dropPoint || 'Pos Kantin Utama');
    const scheduleCodeToRemove = body.scheduleIdToRemove || null;

    const result = recordDepositInDb({
      targetUserId: user.id,
      category,
      weight,
      dropPoint,
      recordedByUserId: user.id,
      scheduleCodeToRemove
    });

    const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    return sendJson(res, 201, {
      result,
      ...buildAuthResponse(freshUser)
    });
  }

  // 8. POST /api/rewards/redeem
  if (method === 'POST' && pathname === '/api/rewards/redeem') {
    const body = await readJsonBody(req);
    const reward = REWARD_CATALOG.find((item) => item.id === body.rewardId);
    if (!reward) {
      return sendJson(res, 404, { error: 'Reward tidak ditemukan.' });
    }

    const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    if (freshUser.points < reward.cost) {
      return sendJson(res, 400, {
        error: 'Saldo poin belum mencukupi.',
        shortfall: reward.cost - freshUser.points
      });
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const code = `SP-${reward.prefix}-${randomDigits}`;
    const issuedAt = getNowLabel();
    const isMerchant = reward.category === 'kantin' || reward.category === 'fotokopi';

    db.exec('BEGIN');
    try {
      db.prepare(`
        UPDATE users
        SET points = points - ?,
            merchant_redemptions_count = merchant_redemptions_count + ?
        WHERE id = ?
      `).run(reward.cost, isMerchant ? 1 : 0, user.id);

      db.prepare(`
        INSERT INTO vouchers (
          voucher_code, user_id, reward_id, category_label, name, merchant, cost, issued_label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(code, user.id, reward.id, reward.categoryLabel, reward.name, reward.merchant, reward.cost, issuedAt);

      db.prepare(`
        INSERT INTO transactions (tx_code, user_id, type, title, meta, points_delta)
        VALUES (?, ?, 'redeem', ?, ?, ?)
      `).run(
        `TX-R${Date.now().toString().slice(-4)}`,
        user.id,
        `Tukar ${reward.name}`,
        `${reward.categoryLabel} · ${issuedAt}`,
        -reward.cost
      );

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    const voucher = {
      id: code,
      code,
      rewardId: reward.id,
      categoryLabel: reward.categoryLabel,
      name: reward.name,
      merchant: reward.merchant,
      cost: reward.cost,
      issuedAt
    };

    return sendJson(res, 201, {
      voucher,
      ...buildAuthResponse(updatedUser)
    });
  }

  // 9. POST /api/missions/claim
  if (method === 'POST' && pathname === '/api/missions/claim') {
    const body = await readJsonBody(req);
    const mission = MISSIONS.find((m) => m.id === body.missionId);
    if (!mission) {
      return sendJson(res, 404, { error: 'Misi tidak ditemukan.' });
    }

    const already = db
      .prepare('SELECT 1 FROM claimed_missions WHERE user_id = ? AND mission_id = ?')
      .get(user.id, mission.id);
    if (already) {
      return sendJson(res, 409, { error: 'Bonus misi ini sudah pernah diklaim.' });
    }

    const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    const depositedCategories = db
      .prepare('SELECT DISTINCT category FROM deposits WHERE user_id = ?')
      .all(user.id)
      .map((r) => r.category);

    if (!mission.check(freshUser, depositedCategories)) {
      return sendJson(res, 400, { error: 'Target misi belum terpenuhi.' });
    }

    db.exec('BEGIN');
    try {
      db.prepare('INSERT INTO claimed_missions (user_id, mission_id) VALUES (?, ?)').run(
        user.id,
        mission.id
      );
      db.prepare('UPDATE users SET points = points + ? WHERE id = ?').run(mission.bonus, user.id);
      db.prepare(`
        INSERT INTO transactions (tx_code, user_id, type, title, meta, points_delta)
        VALUES (?, ?, 'mission', ?, ?, ?)
      `).run(
        `TX-M${Date.now().toString().slice(-4)}`,
        user.id,
        `Bonus Misi: ${mission.title}`,
        `Gamifikasi Kampus · ${getNowLabel()}`,
        mission.bonus
      );
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    return sendJson(res, 200, {
      mission: { id: mission.id, title: mission.title, bonus: mission.bonus },
      ...buildAuthResponse(updatedUser)
    });
  }

  // ---- ADMIN-ONLY ROUTES (Strictly RBAC protected) ----
  if (pathname.startsWith('/api/admin/')) {
    if (user.role !== 'admin') {
      return sendJson(res, 403, {
        error: 'Akses ditolak. Halaman dan fitur ini hanya untuk Admin.'
      });
    }

    // 10. GET /api/admin/overview
    if (method === 'GET' && pathname === '/api/admin/overview') {
      return sendJson(res, 200, buildAuthResponse(user));
    }

    // 11. POST /api/admin/weigh
    if (method === 'POST' && pathname === '/api/admin/weigh') {
      const body = await readJsonBody(req);
      const studentCode = String(body.studentId || '').trim();
      const targetUser = db
        .prepare("SELECT * FROM users WHERE student_code = ? AND role = 'student'")
        .get(studentCode);

      if (!targetUser) {
        return sendJson(res, 404, { error: 'Mahasiswa tidak ditemukan di database.' });
      }

      const result = recordDepositInDb({
        targetUserId: targetUser.id,
        category: body.category,
        weight: Number(body.weight),
        dropPoint: String(body.dropPoint || 'Pos Kantin Utama'),
        recordedByUserId: user.id
      });

      const freshAdmin = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      return sendJson(res, 201, {
        result,
        ...buildAuthResponse(freshAdmin)
      });
    }

    // 12. POST /api/admin/reset-demo
    if (method === 'POST' && pathname === '/api/admin/reset-demo') {
      const { token, admin } = resetDemoDatabase(user.id);
      return sendJson(res, 200, buildAuthResponse(admin), {
        'Set-Cookie': makeSessionCookie(token)
      });
    }
  }

  return sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
}

/* =========================================================
   MAIN SERVER
   ========================================================= */
const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;

    if (pathname.startsWith('/api/')) {
      return await handleApi(req, res, pathname);
    }

    const staticEntry = STATIC_FILES[pathname];
    if (staticEntry && req.method.toUpperCase() === 'GET') {
      const fullPath = path.join(__dirname, staticEntry.file);
      const content = fs.readFileSync(fullPath);
      res.writeHead(200, {
        'Content-Type': staticEntry.type,
        'Cache-Control': 'no-cache'
      });
      return res.end(content);
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  } catch (err) {
    const status = err.message && err.message.includes('valid') ? 400 : 500;
    sendJson(res, status, { error: err.message || 'Terjadi kesalahan pada server.' });
  }
});

server.listen(PORT, () => {
  console.log(`SetorPoin server berjalan di http://localhost:${PORT}`);
  console.log(`Database SQLite aktif di: ${DB_PATH}`);
});
