// Secure Authentication & Session Management Service (Local + Vercel Serverless Compatible)
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { addUserProfile, getUserById, USER_PROFILES } from './userService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.NOW_REGION);
const DATA_DIR = IS_VERCEL ? os.tmpdir() : path.join(__dirname, '../data');
const ACCOUNTS_FILE = path.join(DATA_DIR, IS_VERCEL ? 'medicare_auth_accounts.json' : 'auth_accounts.json');

const TOKEN_SECRET = process.env.AUTH_SECRET || 'medicare-ai-2026-clinical-secret-key';
const revokedTokens = new Set();
let memoryAccountsCache = null;

function buildDefaultAccounts() {
  return [
    {
      id: 'acc-1',
      name: 'Aarav Sharma',
      email: 'aarav@medicare.ai',
      passwordHash: hashPassword('Demo@123'),
      linkedProfileId: 'user-1',
      role: 'Patient',
      age: 26,
      gender: 'Male',
      bloodGroup: 'O+',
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
      age: 54,
      gender: 'Female',
      bloodGroup: 'B+',
      phone: '+91 98765 43211',
      createdAt: new Date().toISOString()
    }
  ];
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

  if (signature.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
    return null;
  }

  const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (decoded.exp && Date.now() > decoded.exp) {
    return null;
  }
  return decoded;
}

function loadAccounts() {
  if (memoryAccountsCache && IS_VERCEL) {
    return memoryAccountsCache;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ACCOUNTS_FILE)) {
      const defaults = buildDefaultAccounts();
      fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(defaults, null, 2));
      memoryAccountsCache = defaults;
      return defaults;
    }
    const raw = fs.readFileSync(ACCOUNTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    memoryAccountsCache = parsed;
    return parsed;
  } catch {
    if (!memoryAccountsCache) {
      memoryAccountsCache = buildDefaultAccounts();
    }
    return memoryAccountsCache;
  }
}

function saveAccounts(accounts) {
  memoryAccountsCache = accounts;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
  } catch (err) {
    console.warn('[Auth] Ephemeral memory mode (disk save skipped):', err.message);
  }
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
    age: Number(age) || 26,
    gender,
    bloodGroup,
    phone,
    createdAt: new Date().toISOString()
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  const token = signToken({
    accountId: newAccount.id,
    name: newAccount.name,
    email: newAccount.email,
    linkedProfileId: profile.id,
    age: newAccount.age,
    gender: newAccount.gender,
    bloodGroup: newAccount.bloodGroup,
    phone: newAccount.phone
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
      age: account.age || 26,
      gender: account.gender || 'Male',
      bloodGroup: account.bloodGroup || 'O+',
      emergencyContact: account.phone
    });
    account.linkedProfileId = profile.id;
    saveAccounts(accounts);
  }

  const token = signToken({
    accountId: account.id,
    name: account.name,
    email: account.email,
    linkedProfileId: profile.id,
    age: profile.age,
    gender: profile.gender,
    bloodGroup: profile.bloodGroup,
    phone: account.phone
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

  if (account) {
    const profile = getUserById(account.linkedProfileId);
    return {
      account: sanitizeAccount(account),
      userProfile: profile
    };
  }

  // Stateless recovery across cold serverless containers using cryptographically verified JWT claims
  const recoveredProfile = USER_PROFILES.find(u => u.id === decoded.linkedProfileId) || {
    id: decoded.linkedProfileId || `user-${decoded.accountId}`,
    name: decoded.name || 'Patient',
    relation: 'Self',
    age: decoded.age || 26,
    gender: decoded.gender || 'Male',
    bloodGroup: decoded.bloodGroup || 'O+',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    chronicConditions: [],
    allergies: ['None known'],
    emergencyContact: decoded.phone || '+91 98765 43210',
    vitalsHistory: USER_PROFILES[0].vitalsHistory
  };

  return {
    account: {
      id: decoded.accountId,
      name: decoded.name,
      email: decoded.email,
      linkedProfileId: recoveredProfile.id,
      role: 'Patient',
      phone: decoded.phone
    },
    userProfile: recoveredProfile
  };
}

export function logoutSession(token) {
  if (token) {
    revokedTokens.add(token);
  }
  return { success: true, message: 'Logged out securely.' };
}
