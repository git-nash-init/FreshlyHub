/**
 * FreshlyHub 2.0 Validators, Security Helpers & Fuzzy Search Engine
 * Zero external runtime dependencies; safe for Web and React Native.
 */

import type {
  Coupon,
  Currency,
  Product,
  ProductUploadValidation,
} from '../types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const IN_PHONE_REGEX = /^[6-9][0-9]{9}$/;
const INTL_PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);

export const MAX_UPLOAD_FILES = 5;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validatePhone(raw: string): ValidationResult {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (!cleaned) {
    return { valid: false, error: 'Enter your 10-digit mobile number to continue.' };
  }
  if (cleaned.startsWith('+91') && cleaned.length === 13) {
    const local = cleaned.slice(3);
    return IN_PHONE_REGEX.test(local)
      ? { valid: true }
      : { valid: false, error: 'Indian mobile numbers should start with 6, 7, 8, or 9.' };
  }
  if (IN_PHONE_REGEX.test(cleaned)) {
    return { valid: true };
  }
  if (INTL_PHONE_REGEX.test(cleaned)) {
    return { valid: true };
  }
  return {
    valid: false,
    error: 'Enter a valid 10-digit Indian mobile number or international number with + code.',
  };
}

export function validateOtp(raw: string, expectedLength: 4 | 6 = 4): ValidationResult {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return { valid: false, error: `Enter the ${expectedLength}-digit verification code.` };
  }
  if (digits.length !== expectedLength) {
    return { valid: false, error: `Verification code must be exactly ${expectedLength} digits.` };
  }
  return { valid: true };
}

export function validateEmail(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter your email address.' };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email like name@example.com.' };
  }
  return { valid: true };
}

export function validatePincode(raw: string): ValidationResult {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return { valid: false, error: 'Enter a 6-digit delivery pincode.' };
  }
  if (!PINCODE_REGEX.test(digits)) {
    return { valid: false, error: 'Enter a valid 6-digit Indian pincode (example: 781003).' };
  }
  return { valid: true };
}

export interface PasswordStrengthResult extends ValidationResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasDigit: boolean;
    hasSymbol: boolean;
  };
}

export function validatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const passedCore = checks.minLength && checks.hasUpper && checks.hasLower && checks.hasDigit;
  let rawScore = 0;
  if (checks.minLength) rawScore += 1;
  if (checks.hasUpper && checks.hasLower) rawScore += 1;
  if (checks.hasDigit) rawScore += 1;
  if (checks.hasSymbol && password.length >= 10) rawScore += 1;
  const score = Math.min(4, rawScore) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<PasswordStrengthResult['score'], PasswordStrengthResult['label']> = {
    0: 'Weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };

  if (!password) {
    return {
      valid: false,
      error: 'Create a password with at least 8 characters, uppercase, lowercase, and a number.',
      score: 0,
      label: 'Weak',
      checks,
    };
  }

  return {
    valid: passedCore,
    error: passedCore
      ? undefined
      : 'Use at least 8 characters with uppercase, lowercase, and one digit.',
    score,
    label: labels[score],
    checks,
  };
}

export function validateQuantityBounds(
  desiredQty: number,
  moq: number,
  maxQty: number,
  stock: number
): ValidationResult {
  if (stock <= 0) {
    return { valid: false, error: 'This item is currently out of stock.' };
  }
  if (!Number.isInteger(desiredQty) || desiredQty < 0) {
    return { valid: false, error: 'Quantity must be a whole number.' };
  }
  if (desiredQty > 0 && desiredQty < moq) {
    return { valid: false, error: `Minimum order quantity is ${moq}.` };
  }
  const effectiveCap = Math.min(maxQty, stock);
  if (desiredQty > effectiveCap) {
    return {
      valid: false,
      error: `Maximum ${effectiveCap} available for this order right now.`,
    };
  }
  return { valid: true };
}

export function validateCodChangeAmount(
  orderTotal: number,
  changeFor: number | null
): ValidationResult {
  if (changeFor === null || Number.isNaN(changeFor)) {
    return { valid: true };
  }
  if (changeFor < orderTotal) {
    return {
      valid: false,
      error: `Cash amount must be at least the order total of INR ${Math.ceil(orderTotal)}.`,
    };
  }
  if (changeFor > 10000) {
    return {
      valid: false,
      error: 'For safety, riders cannot carry change for amounts above INR 10,000.',
    };
  }
  return { valid: true };
}

export function calculateCouponEligibility(
  coupon: Coupon | undefined,
  subtotal: number,
  deliveryFee: number,
  options?: {
    isFirstOrder?: boolean;
    isMember?: boolean;
    cartCategoryIds?: string[];
    nowIso?: string;
  }
): {
  eligible: boolean;
  discountAmount: number;
  freeDelivery: boolean;
  reason?: string;
} {
  if (!coupon) {
    return { eligible: false, discountAmount: 0, freeDelivery: false, reason: 'Coupon code not found.' };
  }
  const now = options?.nowIso ? new Date(options.nowIso).getTime() : Date.now();
  const expiry = new Date(coupon.expiryDate).getTime();
  if (Number.isFinite(expiry) && expiry < now) {
    return { eligible: false, discountAmount: 0, freeDelivery: false, reason: `Code ${coupon.code} has expired.` };
  }
  if (coupon.firstOrderOnly && options?.isFirstOrder === false) {
    return { eligible: false, discountAmount: 0, freeDelivery: false, reason: `${coupon.code} is valid only on your first order.` };
  }
  if (coupon.memberOnly && options?.isMember === false) {
    return { eligible: false, discountAmount: 0, freeDelivery: false, reason: `${coupon.code} is reserved for Fresh Club members.` };
  }
  if (coupon.applicableCategoryIds && coupon.applicableCategoryIds.length > 0 && options?.cartCategoryIds) {
    const matches = options.cartCategoryIds.some((cid) => coupon.applicableCategoryIds?.includes(cid));
    if (!matches) {
      return {
        eligible: false,
        discountAmount: 0,
        freeDelivery: false,
        reason: `${coupon.code} applies to selected local categories not currently in your cart.`,
      };
    }
  }
  if (subtotal < coupon.minOrder) {
    const remaining = Math.ceil(coupon.minOrder - subtotal);
    return {
      eligible: false,
      discountAmount: 0,
      freeDelivery: false,
      reason: `Add INR ${remaining} more to unlock ${coupon.code}.`,
    };
  }

  if (coupon.type === 'free_delivery') {
    return {
      eligible: true,
      discountAmount: deliveryFee,
      freeDelivery: true,
    };
  }
  if (coupon.type === 'flat') {
    return {
      eligible: true,
      discountAmount: Math.min(coupon.value, coupon.maxDiscount, subtotal),
      freeDelivery: false,
    };
  }
  const pctAmount = Math.round((subtotal * coupon.value) / 100);
  return {
    eligible: true,
    discountAmount: Math.min(pctAmount, coupon.maxDiscount, subtotal),
    freeDelivery: false,
  };
}

export function validateUploadFiles(
  files: Array<{ name: string; size: number; type: string }>
): ProductUploadValidation {
  if (files.length === 0) {
    return {
      valid: false,
      error: 'Select at least one JPG, PNG, or WebP photo.',
      acceptedFiles: [],
      rejectedFiles: [],
    };
  }
  if (files.length > MAX_UPLOAD_FILES) {
    return {
      valid: false,
      error: `Upload up to ${MAX_UPLOAD_FILES} images at a time.`,
      acceptedFiles: [],
      rejectedFiles: files.slice(MAX_UPLOAD_FILES).map((f) => ({
        name: f.name,
        reason: 'Exceeds max file count',
      })),
    };
  }

  const acceptedFiles: ProductUploadValidation['acceptedFiles'] = [];
  const rejectedFiles: ProductUploadValidation['rejectedFiles'] = [];

  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const mimeOk = ALLOWED_IMAGE_MIME.has(file.type.toLowerCase());
    const extOk = ALLOWED_IMAGE_EXT.has(ext);
    if (!mimeOk || !extOk) {
      rejectedFiles.push({
        name: file.name,
        reason: 'Only JPG, PNG, or WebP images are permitted.',
      });
      continue;
    }
    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      rejectedFiles.push({
        name: file.name,
        reason: 'File must be smaller than 5 MB.',
      });
      continue;
    }
    acceptedFiles.push(file);
  }

  return {
    valid: rejectedFiles.length === 0 && acceptedFiles.length > 0,
    error: rejectedFiles.length > 0 ? rejectedFiles[0].reason : undefined,
    acceptedFiles,
    rejectedFiles,
  };
}

/**
 * XSS hardening: escape HTML control characters before any interpolation.
 */
export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips script/style/HTML tags and trims control chars for plain text input.
 */
export function sanitizeText(raw: string, maxLength = 500): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Blocks javascript:, data:, vbscript:, and unknown redirect schemes.
 */
export function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const temp = prev[j];
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + cost);
      diag = temp;
    }
  }
  return prev[t.length];
}

export function suggestSearchTerms(
  query: string,
  products: Product[],
  limit = 5
): string[] {
  const cleaned = query.trim().toLowerCase();
  const vocabulary = new Set<string>([
    'rohu',
    'katla',
    'paneer',
    'milk',
    'tomato',
    'bhindi',
    'potato',
    'onion',
    'banana',
    'malbhog',
    'joha rice',
    'mustard oil',
    'assam tea',
    'brown eggs',
    'bhut jolokia',
    'makhana',
    'momos',
    'honey',
    'kaji nemu',
    'ghee',
    'coriander',
    'poi xaak',
  ]);

  for (const p of products) {
    vocabulary.add(p.name.split('(')[0].trim().toLowerCase());
    for (const tag of p.tags) {
      if (tag.length > 2 && !tag.startsWith('cat-')) {
        vocabulary.add(tag.toLowerCase());
      }
    }
  }

  if (!cleaned) {
    return ['rohu', 'malai paneer', 'joha rice', 'assam tea', 'kaji nemu'].slice(0, limit);
  }

  const scored = Array.from(vocabulary).map((term) => {
    const containsBonus = term.includes(cleaned) || cleaned.includes(term) ? -3 : 0;
    const distance = levenshteinDistance(cleaned, term);
    return { term, score: distance + containsBonus, distance };
  });

  scored.sort((a, b) => a.score - b.score || a.term.length - b.term.length);
  const maxAllowed = Math.max(2, Math.floor(cleaned.length * 0.55));
  return scored
    .filter((item) => item.term !== cleaned && (item.score <= maxAllowed || item.term.includes(cleaned)))
    .slice(0, limit)
    .map((item) => item.term);
}

export const INR_TO_USD_RATE = 84;

export function formatMoney(
  amountInInr: number,
  currency: Currency = 'INR',
  options?: { showDecimals?: boolean }
): string {
  const showDecimals = options?.showDecimals ?? false;
  if (currency === 'USD') {
    const converted = amountInInr / INR_TO_USD_RATE;
    return `$${converted.toFixed(showDecimals || converted < 10 ? 2 : 0)}`;
  }
  const rounded = showDecimals ? amountInInr.toFixed(2) : Math.round(amountInInr).toLocaleString('en-IN');
  return `₹${rounded}`;
}
