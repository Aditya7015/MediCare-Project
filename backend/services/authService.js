// Secure Authentication & Session Management Service
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { addUserProfile, getUserById, USER_PROFILES } from './userService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const ACCOUNTS_FILE = path.join(DATA_DIR, 'auth_accounts.json');

const TOKEN_SECRET = process.env.AUTH_SECRET || 'medicare-ai-2026-clinical-secret-key';
const revokedTokens = new Set();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPassword(password, salt = null) {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derivedKey, 'hex'));
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({
    ...payload,
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
  })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

function decodeAndVerifyToken(token) {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
    return null;
  }

  const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (decoded.exp && Date.now() > decoded.exp) {
    return null;
  }
  return decoded;
}

function loadAccounts() {
  ensureDataDir();
  if (!fs.existsSync(ACCOUNTS_FILE)) {
    const defaultAccounts = [
      {
        id: 'acc-1',
        name: 'Aarav Sharma',
        email: 'aarav@medicare.ai',
        passwordHash: hashPassword('Demo@123'),
        linkedProfileId: 'user-1',
        role: 'Patient',
        phone: '+91 98765 43210',
        createdAt: new Date().toISOString()
      },
      {
        id: 'acc-2',
        name: 'Sunita Sharma',
        email: 'sunita@medicare.ai',
        passwordHash: hashPassword('Demo@123'),
        linkedProfileId: 'user-2',
        role: 'Patient',
        phone: '+91 98765 43211',
        createdAt: new Date().toISOString()
      }
    ];
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(defaultAccounts, null, 2));
    return defaultAccounts;
  }

  try {
    const raw = fs.readFileSync(ACCOUNTS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  ensureDataDir();
  fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
}

function sanitizeAccount(acc) {
  const { passwordHash, ...safe } = acc;
  return safe;
}

export function registerAccount({
  name,
  email,
  password,
  age = 26,
  gender = 'Male',
  bloodGroup = 'O+',
  phone = '+91 98765 43210',
  chronicConditions = '',
  allergies = ''
}) {
  if (!name || !email || !password) {
    throw new Error('Full name, email, and password are required.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const accounts = loadAccounts();
  if (accounts.some(a => a.email === normalizedEmail)) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  // Create personalized health profile with baseline 7-day vitals trend
  const baseSugar = 90 + Math.floor(Math.random() * 12);
  const baseSys = 116 + Math.floor(Math.random() * 10);
  const baseDia = 76 + Math.floor(Math.random() * 6);
  const profile = addUserProfile({
    name: name.trim(),
    relation: 'Self',
    age: Number(age) || 26,
    gender,
    bloodGroup,
    chronicConditions: chronicConditions || 'None',
    allergies: allergies || 'None known',
    emergencyContact: phone,
    fastingGlucose: baseSugar,
    ppGlucose: baseSugar + 32,
    systolicBP: baseSys,
    diastolicBP: baseDia
  });

  // Seed 5 days of smooth personalized trend history so graphs look rich right away
  profile.vitalsHistory = [
    { date: 'Day 1', fastingGlucose: baseSugar + 3, ppGlucose: baseSugar + 36, systolicBP: baseSys + 4, diastolicBP: baseDia + 2, heartRate: 74, spo2: 98 },
    { date: 'Day 2', fastingGlucose: baseSugar + 1, ppGlucose: baseSugar + 33, systolicBP: baseSys + 2, diastolicBP: baseDia + 1, heartRate: 72, spo2: 99 },
    { date: 'Day 3', fastingGlucose: baseSugar - 2, ppGlucose: baseSugar + 29, systolicBP: baseSys, diastolicBP: baseDia, heartRate: 71, spo2: 99 },
    { date: 'Day 4', fastingGlucose: baseSugar + 2, ppGlucose: baseSugar + 34, systolicBP: baseSys + 1, diastolicBP: baseDia + 1, heartRate: 73, spo2: 98 },
    { date: 'Today', fastingGlucose: baseSugar, ppGlucose: baseSugar + 30, systolicBP: baseSys - 1, diastolicBP: baseDia, heartRate: 72, spo2: 99 }
  ];

  const newAccount = {
    id: `acc-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    linkedProfileId: profile.id,
    role: 'Patient',
    phone,
    createdAt: new Date().toISOString()
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  const token = signToken({
    accountId: newAccount.id,
    email: newAccount.email,
    linkedProfileId: profile.id
  });

  return {
    success: true,
    token,
    account: sanitizeAccount(newAccount),
    userProfile: profile
  };
}

export function loginAccount({ email, password }) {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = loadAccounts();
  const account = accounts.find(a => a.email === normalizedEmail);

  if (!account || !verifyPassword(password, account.passwordHash)) {
    throw new Error('Invalid email or password.');
  }

  let profile = USER_PROFILES.find(u => u.id === account.linkedProfileId);
  if (!profile) {
    profile = addUserProfile({
      name: account.name,
      relation: 'Self',
      emergencyContact: account.phone
    });
    account.linkedProfileId = profile.id;
    saveAccounts(accounts);
  }

  const token = signToken({
    accountId: account.id,
    email: account.email,
    linkedProfileId: profile.id
  });

  return {
    success: true,
    token,
    account: sanitizeAccount(account),
    userProfile: profile
  };
}

export function getAuthenticatedSession(token) {
  const decoded = decodeAndVerifyToken(token);
  if (!decoded) return null;

  const accounts = loadAccounts();
  const account = accounts.find(a => a.id === decoded.accountId);
  if (!account) return null;

  const profile = getUserById(account.linkedProfileId);
  return {
    account: sanitizeAccount(account),
    userProfile: profile
  };
}

export function logoutSession(token) {
  if (token) {
    revokedTokens.add(token);
  }
  return { success: true, message: 'Logged out securely.' };
}
