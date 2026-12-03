import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLoginRateLimiter,
  hashPassword,
  issueAdminToken,
  revokeAdminToken,
  verifyAdminToken,
  verifyPasswordHash,
} from './auth';
import { scrubMongoSecrets } from './db';
import { DEFAULT_PRODUCTS } from './seedData';
import {
  validateContactInput,
  validateCustomerEnquiryInput,
  validateDealerEnquiryInput,
  validateImageMagicBytes,
} from './validation';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('VajraStrong#2026');
  assert.equal(verifyPasswordHash('VajraStrong#2026', hash), true);
  assert.equal(verifyPasswordHash('WrongPass', hash), false);
});

test('HMAC bearer token validation accepts valid tokens, rejects tampered ones, and honors revocation', () => {
  const { token } = issueAdminToken();
  assert.equal(verifyAdminToken(token), true);
  assert.equal(verifyAdminToken(`${token}tampered`), false);
  assert.equal(verifyAdminToken('invalid'), false);
  revokeAdminToken(token);
  assert.equal(verifyAdminToken(token), false);
});

test('login rate limiter locks after max failed attempts and resets on success', () => {
  const limiter = createLoginRateLimiter(3, 60_000);
  assert.equal(limiter.check('ip1').allowed, true);
  limiter.recordFailure('ip1');
  limiter.recordFailure('ip1');
  assert.equal(limiter.check('ip1').allowed, true);
  limiter.recordFailure('ip1');
  assert.equal(limiter.check('ip1').allowed, false);
  limiter.reset('ip1');
  assert.equal(limiter.check('ip1').allowed, true);
});

test('scrubMongoSecrets strips database credentials from error strings', () => {
  const raw = 'Failed connecting to mongodb+srv://adminUser:SuperSecret99@cluster0.mongodb.net/vajra';
  const cleaned = scrubMongoSecrets(raw);
  assert.equal(cleaned.includes('SuperSecret99'), false);
  assert.equal(cleaned.includes('adminUser'), false);
  assert.ok(cleaned.includes('mongodb+srv://[redacted]@cluster0.mongodb.net/vajra'));
});

test('DEFAULT_PRODUCTS includes separate active C1 and C2 tile adhesive products', () => {
  const c1 = DEFAULT_PRODUCTS.find((p) => p.name.includes('C1 Tile Adhesive'));
  const c2 = DEFAULT_PRODUCTS.find((p) => p.name.includes('C2 Tile Adhesive'));
  assert.ok(c1);
  assert.ok(c2);
  assert.notEqual(c1.id, c2.id);
  assert.equal(c1.status, 'active');
  assert.equal(c2.status, 'active');
});

test('validateCustomerEnquiryInput validates required fields, email, and PIN code', () => {
  const bad = validateCustomerEnquiryInput({ customerName: 'A', phoneNumber: '123' });
  assert.equal(bad.ok, false);

  const badEmail = validateCustomerEnquiryInput({
    customerName: 'Ramesh Kumar',
    customerEmail: 'invalid-email',
    phoneNumber: '9876543210',
    whatsappNumber: '',
    productSelection: 'VAJRA C1 Tile Adhesive',
    requiredQuantity: '50 Bags',
    address: 'Plot 12, Industrial Estate',
    pinCode: '500001',
    district: 'Hyderabad',
    state: 'Telangana',
    additionalMessage: '',
  });
  assert.equal(badEmail.ok, false);

  const good = validateCustomerEnquiryInput({
    customerName: 'Ramesh Kumar',
    customerEmail: 'Ramesh@Example.com',
    phoneNumber: '9876543210',
    whatsappNumber: '',
    productSelection: 'VAJRA C2 Tile Adhesive',
    requiredQuantity: '50 Bags',
    address: 'Plot 12, Industrial Estate',
    pinCode: '500001',
    district: 'Hyderabad',
    state: 'Telangana',
    additionalMessage: 'Need delivery next week',
  });
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.data.customerEmail, 'ramesh@example.com');
    assert.equal(good.data.whatsappNumber, '9876543210');
  }
});

test('validateDealerEnquiryInput and validateContactInput enforce valid inputs and reject symbol-only or honeypot payloads', () => {
  const dealerOk = validateDealerEnquiryInput({
    dealerName: 'Suresh',
    businessName: 'Suresh Traders',
    mobileNumber: '9876501234',
    address: 'Main Market Road',
    pinCode: '411001',
    district: 'Pune',
    state: 'Maharashtra',
    message: 'Interested in dealership',
  });
  assert.equal(dealerOk.ok, true);

  const dealerPunct = validateDealerEnquiryInput({
    dealerName: ";'",
    businessName: 'Valid Traders',
    mobileNumber: '9876501234',
    address: 'Main Market Road',
    pinCode: '411001',
    district: 'Pune',
    state: 'Maharashtra',
    message: '',
  });
  assert.equal(dealerPunct.ok, false);

  const dealerBot = validateDealerEnquiryInput({
    dealerName: 'Suresh',
    businessName: 'Suresh Traders',
    mobileNumber: '9876501234',
    address: 'Main Market Road',
    pinCode: '411001',
    district: 'Pune',
    state: 'Maharashtra',
    website: 'https://spam.example.com',
  });
  assert.equal(dealerBot.ok, false);

  const contactBad = validateContactInput({ name: 'A', contactInfo: '12', message: 'hi' });
  assert.equal(contactBad.ok, false);
});

test('validateImageMagicBytes accepts JPEG, PNG, WebP headers and rejects mismatched payloads', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const fake = new Uint8Array([0x3c, 0x73, 0x76, 0x67, 0x20, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(validateImageMagicBytes(png, 'image/png'), true);
  assert.equal(validateImageMagicBytes(jpg, 'image/jpeg'), true);
  assert.equal(validateImageMagicBytes(fake, 'image/png'), false);
});
