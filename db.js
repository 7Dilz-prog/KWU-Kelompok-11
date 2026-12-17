'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = path.join(__dirname, 'setorpoin.db');
const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

/* =========================================================
   DOMAIN CONSTANTS (Source of Truth di Server)
   ========================================================= */
const WASTE_CATEGORIES = {
  kardus: {
    id: 'kardus',
    name: 'Kardus',
    pointRate: 1500,
    buyerRate: 2200
  },
  plastik: {
    id: 'plastik',
    name: 'Botol Plastik PET',
    pointRate: 2000,
    buyerRate: 3200
  },
  kertas: {
    id: 'kertas',
    name: 'Kertas HVS Bekas',
    pointRate: 1800,
    buyerRate: 2700
  }
};

const FACULTIES = {
  teknik: { id: 'teknik', short: 'Teknik', name: 'Fakultas Teknik', baseMembers: 141, baseKg: 61.0 },
  feb: { id: 'feb', short: 'FEB', name: 'Fakultas Ekonomi & Bisnis', baseMembers: 127, baseKg: 55.2 },
  fikom: { id: 'fikom', short: 'Ilmu Komunikasi', name: 'Fakultas Ilmu Komunikasi', baseMembers: 95, baseKg: 42.8 },
  hukum: { id: 'hukum', short: 'Hukum', name: 'Fakultas Hukum', baseMembers: 83, baseKg: 33.9 },
  fasilkom: { id: 'fasilkom', short: 'Ilmu Komputer', name: 'Fakultas Ilmu Komputer', baseMembers: 79, baseKg: 33.0 }
};

const REWARD_CATALOG = [
  {
    id: 'knt-makan-5k',
    category: 'kantin',
    categoryLabel: 'Kantin Kampus',
    name: 'Voucher Makan Rp5.000',
    merchant: 'Berlaku di seluruh tenant Kantin Utama',
    cost: 5000,
    prefix: 'KNT'
  },
  {
    id: 'knt-esteh-2k',
    category: 'kantin',
    categoryLabel: 'Kantin Kampus',
    name: 'Gratis Es Teh / Kopi',
    merchant: 'Tenant Minuman Bu Sari & Kedai Pojok',
    cost: 2000,
    prefix: 'MIN'
  },
  {
    id: 'knt-geprek-8k',
    category: 'kantin',
    categoryLabel: 'Kantin Kampus',
    name: 'Paket Nasi Ayam Geprek',
    merchant: 'Kantin Teknik & Kantin Utama',
    cost: 8500,
    prefix: 'GPK'
  },
  {
    id: 'fkp-print-10',
    category: 'fotokopi',
    categoryLabel: 'Fotokopi & Print',
    name: 'Gratis Print / Fotokopi 10 Lembar',
    merchant: 'Fotokopi FEB & Sentra Print Gerbang',
    cost: 2500,
    prefix: 'PRT'
  },
  {
    id: 'fkp-jilid-4k',
    category: 'fotokopi',
    categoryLabel: 'Fotokopi & Print',
    name: 'Jilid Softcover / Print Warna 5 Lbr',
    merchant: 'Fotokopi FEB (Gedung B Lt. 1)',
    cost: 4000,
    prefix: 'JLD'
  },
  {
    id: 'ew-gopay-10k',
    category: 'ewallet',
    categoryLabel: 'E-Wallet',
    name: 'Saldo GoPay Rp10.000',
    merchant: 'Transfer instan ke nomor terdaftar',
    cost: 10000,
    prefix: 'GPY'
  },
  {
    id: 'ew-dana-10k',
    category: 'ewallet',
    categoryLabel: 'E-Wallet',
    name: 'Saldo DANA Rp10.000',
    merchant: 'Bebas biaya admin, cair otomatis',
    cost: 10000,
    prefix: 'DNA'
  },
  {
    id: 'ew-spay-10k',
    category: 'ewallet',
    categoryLabel: 'E-Wallet',
    name: 'Saldo ShopeePay Rp10.000',
    merchant: 'Proses otomatis maks. 1 menit',
    cost: 10000,
    prefix: 'SPY'
  }
];

const MISSIONS = [
  {
    id: 'weekly-5kg',
    title: 'Setor 5 kg Minggu Ini',
    target: 5.0,
    bonus: 500,
    check: (userRow, depositedCategories) => userRow.weekly_kg >= 5.0
  },
  {
    id: 'three-types',
    title: 'Pilah 3 Jenis Sampah Berbeda',
    target: 3,
    bonus: 300,
    check: (_userRow, depositedCategories) => depositedCategories.length >= 3
  },
  {
    id: 'local-merchant',
    title: 'Dukung Merchant Kampus',
    target: 1,
    bonus: 200,
    check: (userRow) => userRow.merchant_redemptions_count >= 1
  }
];

/* =========================================================
   PASSWORD HASHING & IDENTIFIER HELPERS
   ========================================================= */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function normalizeIdentifier(raw, method) {
  const trimmed = String(raw || '').trim();
  if (method === 'wa' || (!trimmed.includes('@') && /^\+?[\d\s-]+$/.test(trimmed))) {
    return trimmed.replace(/[^\d]/g, '');
  }
  return trimmed.toLowerCase();
}

function getNowLabel() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `Baru saja, ${hh}.${mm}`;
}

function generateUniqueStudentCode() {
  const checkStmt = db.prepare('SELECT 1 FROM users WHERE student_code = ?');
  for (let i = 0; i < 20; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `SP-2026-${num}`;
    if (!checkStmt.get(code)) return code;
  }
  return `SP-2026-${Date.now().toString().slice(-4)}`;
}

/* =========================================================
   SCHEMA INITIALIZATION & SEEDING
   ========================================================= */
function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      identifier TEXT UNIQUE NOT NULL,
      login_method TEXT NOT NULL DEFAULT 'email',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      faculty_id TEXT NOT NULL DEFAULT 'feb',
      points INTEGER NOT NULL DEFAULT 0,
      streak_weeks INTEGER NOT NULL DEFAULT 1,
      weekly_kg REAL NOT NULL DEFAULT 0,
      total_kg REAL NOT NULL DEFAULT 0,
      merchant_redemptions_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faculty_baselines (
      faculty_id TEXT PRIMARY KEY,
      base_kg REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pos_code TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      faculty_id TEXT NOT NULL,
      drop_point TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('kardus', 'plastik', 'kertas')),
      weight REAL NOT NULL,
      points_issued INTEGER NOT NULL,
      revenue_rp INTEGER NOT NULL,
      margin_rp INTEGER NOT NULL,
      recorded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      display_time TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS scheduled_deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      schedule_code TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL CHECK (category IN ('kardus', 'plastik', 'kertas')),
      weight REAL NOT NULL,
      drop_point TEXT NOT NULL,
      schedule_slot TEXT NOT NULL,
      created_label TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS vouchers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      voucher_code TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reward_id TEXT NOT NULL,
      category_label TEXT NOT NULL,
      name TEXT NOT NULL,
      merchant TEXT NOT NULL,
      cost INTEGER NOT NULL,
      issued_label TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tx_code TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('deposit', 'redeem', 'mission')),
      title TEXT NOT NULL,
      meta TEXT NOT NULL,
      points_delta INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS claimed_missions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mission_id TEXT NOT NULL,
      claimed_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      UNIQUE(user_id, mission_id)
    );
  `);
}

function seedInitialData() {
  const insertBaseline = db.prepare(
    'INSERT OR REPLACE INTO faculty_baselines (faculty_id, base_kg) VALUES (?, ?)'
  );
  for (const fac of Object.values(FACULTIES)) {
    insertBaseline.run(fac.id, fac.baseKg);
  }

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if (countRow.cnt > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (
      student_code, name, identifier, login_method, password_hash, role,
      faculty_id, points, streak_weeks, weekly_kg, total_kg, merchant_redemptions_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const adminPass = hashPassword('admin123');
  const studentPass = hashPassword('mahasiswa123');

  const adminRes = insertUser.run(
    'ADM-2026-0001',
    'Admin Pos Timbang',
    'admin@setorpoin.ac.id',
    'email',
    adminPass,
    'admin',
    'feb',
    0,
    1,
    0,
    0,
    0
  );
  const adminId = Number(adminRes.lastInsertRowid);

  const nadiaRes = insertUser.run(
    'SP-2026-0842',
    'Nadia Putri',
    'nadia.putri@mahasiswa.ac.id',
    'email',
    studentPass,
    'student',
    'feb',
    2500,
    3,
    3.0,
    3.0,
    0
  );
  const nadiaId = Number(nadiaRes.lastInsertRowid);

  const dimasRes = insertUser.run(
    'SP-2026-0419',
    'Dimas Pratama',
    'dimas.pratama@mahasiswa.ac.id',
    'email',
    studentPass,
    'student',
    'teknik',
    7000,
    2,
    3.5,
    3.5,
    0
  );
  const dimasId = Number(dimasRes.lastInsertRowid);

  const alyaRes = insertUser.run(
    'SP-2026-0611',
    'Alya Rahma',
    'alya.rahma@mahasiswa.ac.id',
    'email',
    studentPass,
    'student',
    'fikom',
    7200,
    2,
    4.0,
    4.0,
    0
  );
  const alyaId = Number(alyaRes.lastInsertRowid);

  const rakaRes = insertUser.run(
    'SP-2026-0927',
    'Raka Mahendra',
    'raka.mahendra@mahasiswa.ac.id',
    'email',
    studentPass,
    'student',
    'hukum',
    8250,
    4,
    5.5,
    5.5,
    0
  );
  const rakaId = Number(rakaRes.lastInsertRowid);

  // Seed deposits (chronological oldest -> newest so ORDER BY id DESC shows latest first)
  const insertDeposit = db.prepare(`
    INSERT INTO deposits (
      pos_code, user_id, faculty_id, drop_point, category, weight,
      points_issued, revenue_rp, margin_rp, recorded_by, display_time
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertDeposit.run('POS-101', nadiaId, 'feb', 'Pos Fotokopi FEB', 'plastik', 1.0, 2000, 3200, 1200, adminId, '5 hari lalu');
  insertDeposit.run('POS-102', nadiaId, 'feb', 'Pos Kantin Utama', 'kardus', 2.0, 3000, 4400, 1400, adminId, '3 hari lalu');
  insertDeposit.run('POS-103', rakaId, 'hukum', 'Pos Fotokopi FEB', 'kardus', 5.5, 8250, 12100, 3850, adminId, 'Kemarin, 15.10');
  insertDeposit.run('POS-104', alyaId, 'fikom', 'Pos Kantin Utama', 'kertas', 4.0, 7200, 10800, 3600, adminId, 'Hari ini, 10.20');
  insertDeposit.run('POS-105', dimasId, 'teknik', 'Pos Fakultas Teknik', 'plastik', 3.5, 7000, 11200, 4200, adminId, 'Hari ini, 11.40');

  // Seed Nadia's scheduled deposit
  db.prepare(`
    INSERT INTO scheduled_deposits (
      schedule_code, user_id, category, weight, drop_point, schedule_slot, created_label
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run('SCH-204', nadiaId, 'kertas', 1.5, 'Pos Fotokopi FEB', 'Besok, 09.00–11.00 WIB', 'Hari ini, 10.15');

  // Seed student transactions (oldest -> newest)
  const insertTx = db.prepare(`
    INSERT INTO transactions (tx_code, user_id, type, title, meta, points_delta)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertTx.run('TX-S01', nadiaId, 'deposit', 'Setor 1,0 kg Botol Plastik PET', 'Pos Fotokopi FEB · 5 hari lalu', 2000);
  insertTx.run('TX-S02', nadiaId, 'deposit', 'Setor 2,0 kg Kardus', 'Pos Kantin Utama · 3 hari lalu', 3000);
  insertTx.run('TX-S03', nadiaId, 'redeem', 'Tukar Print / Fotokopi 10 Lembar', 'Fotokopi FEB · 2 hari lalu', -2500);

  insertTx.run('TX-D01', dimasId, 'deposit', 'Setor 3,5 kg Botol Plastik PET', 'Pos Fakultas Teknik · Hari ini, 11.40', 7000);
  insertTx.run('TX-A01', alyaId, 'deposit', 'Setor 4,0 kg Kertas HVS Bekas', 'Pos Kantin Utama · Hari ini, 10.20', 7200);
  insertTx.run('TX-R01', rakaId, 'deposit', 'Setor 5,5 kg Kardus', 'Pos Fotokopi FEB · Kemarin, 15.10', 8250);
}

function resetDemoDatabase(currentAdminUserId) {
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM claimed_missions');
    db.exec('DELETE FROM transactions');
    db.exec('DELETE FROM vouchers');
    db.exec('DELETE FROM scheduled_deposits');
    db.exec('DELETE FROM deposits');
    db.exec('DELETE FROM sessions');
    db.exec('DELETE FROM users');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users','deposits','scheduled_deposits','vouchers','transactions','claimed_missions')");
    seedInitialData();

    // Recreate session for the admin who triggered reset
    const adminRow = db.prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1").get();
    const newToken = createSession(adminRow.id);
    db.exec('COMMIT');
    return { token: newToken, admin: adminRow };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/* =========================================================
   SESSIONS
   ========================================================= */
function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    userId,
    expiresAt
  );
  return token;
}

function getUserBySessionToken(token) {
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.*, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return row;
}

function deleteSession(token) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

/* =========================================================
   DOMAIN QUERIES & MUTATIONS
   ========================================================= */
function getFacultyStats() {
  const baselines = db.prepare('SELECT faculty_id, base_kg FROM faculty_baselines').all();
  const depositsByFac = db.prepare(
    'SELECT faculty_id, COALESCE(SUM(weight), 0) AS total_w FROM deposits GROUP BY faculty_id'
  ).all();
  const membersByFac = db.prepare(
    "SELECT faculty_id, COUNT(*) AS cnt FROM users WHERE role = 'student' GROUP BY faculty_id"
  ).all();

  const depMap = Object.fromEntries(depositsByFac.map((r) => [r.faculty_id, Number(r.total_w)]));
  const memMap = Object.fromEntries(membersByFac.map((r) => [r.faculty_id, Number(r.cnt)]));

  const facultyKg = {};
  const facultyMembers = {};
  for (const row of baselines) {
    const base = Number(row.base_kg) || 0;
    facultyKg[row.faculty_id] = Math.round((base + (depMap[row.faculty_id] || 0)) * 10) / 10;
    const facMeta = FACULTIES[row.faculty_id];
    facultyMembers[row.faculty_id] = (facMeta ? facMeta.baseMembers : 50) + (memMap[row.faculty_id] || 0);
  }
  return { facultyKg, facultyMembers };
}

function buildUserState(userRow) {
  const depositedCategories = db
    .prepare('SELECT DISTINCT category FROM deposits WHERE user_id = ?')
    .all(userRow.id)
    .map((r) => r.category);

  const claimedMissions = db
    .prepare('SELECT mission_id FROM claimed_missions WHERE user_id = ?')
    .all(userRow.id)
    .map((r) => r.mission_id);

  const scheduledDeposits = db
    .prepare(`
      SELECT schedule_code AS id, category, weight, drop_point AS dropPoint,
             schedule_slot AS schedule, created_label AS createdAt
      FROM scheduled_deposits
      WHERE user_id = ?
      ORDER BY id DESC
    `)
    .all(userRow.id);

  const vouchers = db
    .prepare(`
      SELECT voucher_code AS id, voucher_code AS code, reward_id AS rewardId,
             category_label AS categoryLabel, name, merchant, cost, issued_label AS issuedAt
      FROM vouchers
      WHERE user_id = ?
      ORDER BY id DESC
    `)
    .all(userRow.id);

  const studentTransactions = db
    .prepare(`
      SELECT tx_code AS id, type, title, meta, points_delta AS pointsDelta
      FROM transactions
      WHERE user_id = ?
      ORDER BY id DESC
      LIMIT 20
    `)
    .all(userRow.id);

  const { facultyKg, facultyMembers } = getFacultyStats();

  return {
    user: {
      dbId: userRow.id,
      id: userRow.student_code,
      name: userRow.name,
      identifier: userRow.identifier,
      loginMethod: userRow.login_method,
      role: userRow.role,
      facultyId: userRow.faculty_id,
      points: userRow.points,
      streakWeeks: userRow.streak_weeks,
      weeklyKg: Math.round(Number(userRow.weekly_kg) * 10) / 10,
      totalKg: Math.round(Number(userRow.total_kg) * 10) / 10,
      depositedCategories,
      merchantRedemptionsCount: userRow.merchant_redemptions_count,
      claimedMissions
    },
    facultyKg,
    facultyMembers,
    scheduledDeposits,
    vouchers,
    studentTransactions
  };
}

function buildAdminPayload() {
  const students = db
    .prepare(`
      SELECT id AS dbId, student_code AS id, name, identifier, faculty_id AS facultyId,
             points, total_kg AS totalKg
      FROM users
      WHERE role = 'student'
      ORDER BY id ASC
    `)
    .all();

  const posLedger = db
    .prepare(`
      SELECT d.pos_code AS id, d.display_time AS time, u.student_code AS studentId,
             u.name AS studentName, d.faculty_id AS facultyId, d.drop_point AS dropPoint,
             d.category, d.weight, d.points_issued AS pointsIssued,
             d.revenue_rp AS revenueRp, d.margin_rp AS marginRp
      FROM deposits d
      JOIN users u ON u.id = d.user_id
      ORDER BY d.id DESC
    `)
    .all();

  return { students, posLedger };
}

function recordDepositInDb({ targetUserId, category, weight, dropPoint, recordedByUserId, scheduleCodeToRemove }) {
  const cat = WASTE_CATEGORIES[category];
  if (!cat) throw new Error('Kategori sampah tidak valid.');

  const cleanWeight = Math.round(Number(weight) * 100) / 100;
  if (!Number.isFinite(cleanWeight) || cleanWeight < 0.1 || cleanWeight > 100) {
    throw new Error('Berat harus antara 0,1 kg sampai 100 kg.');
  }

  const targetUser = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUserId);
  if (!targetUser) throw new Error('Akun mahasiswa tidak ditemukan.');

  const pointsEarned = Math.round(cleanWeight * cat.pointRate);
  const revenueRp = Math.round(cleanWeight * cat.buyerRate);
  const marginRp = revenueRp - pointsEarned;
  const nowLabel = getNowLabel();
  const posCode = `POS-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`;
  const txCode = `TX-${Date.now().toString().slice(-4)}`;
  const weightFormatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(cleanWeight);

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO deposits (
        pos_code, user_id, faculty_id, drop_point, category, weight,
        points_issued, revenue_rp, margin_rp, recorded_by, display_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      posCode,
      targetUser.id,
      targetUser.faculty_id,
      dropPoint,
      category,
      cleanWeight,
      pointsEarned,
      revenueRp,
      marginRp,
      recordedByUserId || targetUser.id,
      nowLabel
    );

    db.prepare(`
      UPDATE users
      SET points = points + ?,
          weekly_kg = ROUND(weekly_kg + ?, 2),
          total_kg = ROUND(total_kg + ?, 2)
      WHERE id = ?
    `).run(pointsEarned, cleanWeight, cleanWeight, targetUser.id);

    db.prepare(`
      INSERT INTO transactions (tx_code, user_id, type, title, meta, points_delta)
      VALUES (?, ?, 'deposit', ?, ?, ?)
    `).run(
      txCode,
      targetUser.id,
      `Setor ${weightFormatted} kg ${cat.name}`,
      `${dropPoint} · ${nowLabel}`,
      pointsEarned
    );

    if (scheduleCodeToRemove) {
      db.prepare('DELETE FROM scheduled_deposits WHERE schedule_code = ? AND user_id = ?').run(
        scheduleCodeToRemove,
        targetUser.id
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    posCode,
    studentName: targetUser.name,
    studentCode: targetUser.student_code,
    pointsEarned,
    revenueRp,
    marginRp,
    catName: cat.name,
    cleanWeight
  };
}

initSchema();
seedInitialData();

module.exports = {
  db,
  DB_PATH,
  WASTE_CATEGORIES,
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
};
