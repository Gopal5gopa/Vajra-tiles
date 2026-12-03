import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import type {
  CompanyProfile,
  GalleryCategory,
  Product,
  ProductCategory,
  WebsiteContent,
} from './src/types/vajra';
import {
  createLoginRateLimiter,
  extractBearerToken,
  hashPassword,
  isSessionSecretConfigured,
  issueAdminToken,
  requireAdminAuth,
  revokeAdminToken,
  verifyEnvPassword,
  verifyPasswordHash,
} from './server/auth';
import {
  addContactMessage,
  addCustomerEnquiry,
  addDealerEnquiry,
  deleteCategory,
  deleteContactMessage,
  deleteCustomerEnquiry,
  deleteDealerEnquiry,
  deleteGalleryItem,
  deleteProduct,
  getAdminPasswordHash,
  getCategories,
  getContactMessages,
  getContent,
  getCustomerEnquiries,
  getCustomerEnquiryById,
  getDatabaseStatus,
  getDbMode,
  getDealerEnquiries,
  getEmailConfig,
  getGallery,
  getProducts,
  getProfile,
  initDatabase,
  saveCategory,
  saveGalleryItem,
  saveProduct,
  setAdminPasswordHash,
  updateContactMessageStatus,
  updateContent,
  updateCustomerEnquiryEmailStatus,
  updateCustomerEnquiryStatus,
  updateDealerEnquiryStatus,
  updateEmailConfig,
  updateProfile,
} from './server/db';
import {
  getSmtpRuntimeStatus,
  sendContactMessageNotificationEmail,
  sendCustomerEnquiryEmails,
  sendDealerEnquiryNotificationEmail,
  sendTestNotificationEmail,
} from './server/mailer';
import {
  cleanString,
  cleanStringArray,
  isValidEmail,
  validateContactInput,
  validateCustomerEnquiryInput,
  validateDealerEnquiryInput,
  validateEmailConfigInput,
  validateImageMagicBytes,
  validateSafeMediaUrl,
} from './server/validation';

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_IMAGE_MIME[file.mimetype] || '.jpg';
      cb(null, `vajra-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are permitted.'));
    }
  },
});

async function startServer() {
  await initDatabase();

  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  const enquiryRateLimiter = createLoginRateLimiter(20, 15 * 60 * 1000);
  function getClientKey(req: express.Request): string {
    return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  }

  // Serve uploaded assets safely from uploads/ with path boundary validation & caching
  app.get('/uploads/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // Public bootstrap data (never exposes customer/dealer enquiries or admin credentials)
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const [profile, categories, activeProducts, allProducts, content, gallery] = await Promise.all([
        getProfile(),
        getCategories(),
        getProducts(false),
        getProducts(true),
        getContent(),
        getGallery(),
      ]);

      const activeCatSet = new Set(activeProducts.map((p) => p.categoryName));
      const draftCategoryNames = categories
        .filter((c) => !activeCatSet.has(c.name) && allProducts.some((p) => p.categoryName === c.name))
        .map((c) => c.name);

      res.json({
        profile,
        categories,
        products: activeProducts,
        draftCategoryNames,
        content,
        gallery,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Public Enquiry Submission Routes
  app.post('/api/enquiries/customer', async (req, res) => {
    const rateKey = `enq-cust:${getClientKey(req)}`;
    const rate = enquiryRateLimiter.check(rateKey);
    if (rate.allowed === false) {
      res.status(429).json({
        error: `Too many enquiry submissions. Please try again in ${rate.retryAfterSeconds}s.`,
      });
      return;
    }
    const parsed = validateCustomerEnquiryInput((req.body || {}) as Record<string, unknown>);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    enquiryRateLimiter.recordFailure(rateKey);
    try {
      const created = await addCustomerEnquiry({
        id: `ce-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        ...parsed.data,
        status: 'New',
        createdAt: new Date().toISOString(),
      });

      const [profile, emailConfig] = await Promise.all([getProfile(), getEmailConfig()]);
      const emailStatus = await sendCustomerEnquiryEmails({
        enquiry: created,
        profile,
        emailConfig,
      });
      await updateCustomerEnquiryEmailStatus(created.id, emailStatus);

      res.status(201).json({
        ok: true,
        id: created.id,
        businessEmailSent: emailStatus.businessEmailSent,
        customerEmailSent: emailStatus.customerEmailSent,
        emailError: emailStatus.error || null,
      });
    } catch {
      res.status(500).json({ error: 'Failed to save customer enquiry.' });
    }
  });

  app.post('/api/enquiries/dealer', async (req, res) => {
    const rateKey = `enq-dealer:${getClientKey(req)}`;
    const rate = enquiryRateLimiter.check(rateKey);
    if (rate.allowed === false) {
      res.status(429).json({
        error: `Too many dealer applications. Please try again in ${rate.retryAfterSeconds}s.`,
      });
      return;
    }
    const parsed = validateDealerEnquiryInput((req.body || {}) as Record<string, unknown>);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    enquiryRateLimiter.recordFailure(rateKey);
    try {
      const created = await addDealerEnquiry({
        id: `de-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        ...parsed.data,
        status: 'New',
        createdAt: new Date().toISOString(),
      });
      Promise.all([getProfile(), getEmailConfig()])
        .then(([profile, emailConfig]) =>
          sendDealerEnquiryNotificationEmail({ enquiry: created, profile, emailConfig })
        )
        .catch(() => {});
      res.status(201).json({ ok: true, id: created.id });
    } catch {
      res.status(500).json({ error: 'Failed to save dealer application.' });
    }
  });

  app.post('/api/enquiries/contact', async (req, res) => {
    const rateKey = `enq-contact:${getClientKey(req)}`;
    const rate = enquiryRateLimiter.check(rateKey);
    if (rate.allowed === false) {
      res.status(429).json({
        error: `Too many contact submissions. Please try again in ${rate.retryAfterSeconds}s.`,
      });
      return;
    }
    const parsed = validateContactInput((req.body || {}) as Record<string, unknown>);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    enquiryRateLimiter.recordFailure(rateKey);
    try {
      const created = await addContactMessage({
        id: `cm-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        ...parsed.data,
        status: 'New',
        createdAt: new Date().toISOString(),
      });
      Promise.all([getProfile(), getEmailConfig()])
        .then(([profile, emailConfig]) =>
          sendContactMessageNotificationEmail({ message: created, profile, emailConfig })
        )
        .catch(() => {});
      res.status(201).json({ ok: true, id: created.id });
    } catch {
      res.status(500).json({ error: 'Failed to save contact message.' });
    }
  });

  const authRateLimiter = createLoginRateLimiter(10, 15 * 60 * 1000);

  // Admin Authentication & First-Run Owner Setup (no public sign-up/registration allowed)
  app.get('/api/admin/status', async (_req, res) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    const dbHash = await getAdminPasswordHash();
    const dbStatus = getDatabaseStatus();
    res.json({
      configured: Boolean(envPass || dbHash),
      usingEnvPassword: Boolean(envPass),
      dbMode: dbStatus.mode,
      uriConfigured: dbStatus.uriConfigured,
    });
  });

  app.post('/api/admin/bootstrap', async (req, res) => {
    const clientKey = `boot:${getClientKey(req)}`;
    const rate = authRateLimiter.check(clientKey);
    if (rate.allowed === false) {
      res.status(429).json({
        error: `Too many setup attempts. Try again in ${rate.retryAfterSeconds}s.`,
      });
      return;
    }

    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    const existingHash = await getAdminPasswordHash();
    if (envPass || existingHash) {
      authRateLimiter.recordFailure(clientKey);
      res.status(403).json({
        error: 'Public registration is disabled. Administrator access is already configured.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8 || password.length > 128) {
      authRateLimiter.recordFailure(clientKey);
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    const hashed = hashPassword(password);
    await setAdminPasswordHash(hashed);
    authRateLimiter.reset(clientKey);
    const session = issueAdminToken();
    res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/admin/login', async (req, res) => {
    const clientKey = `login:${getClientKey(req)}`;
    const rate = authRateLimiter.check(clientKey);
    if (rate.allowed === false) {
      res.status(429).json({
        error: `Too many failed login attempts. Try again in ${rate.retryAfterSeconds}s.`,
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      if (!verifyEnvPassword(password, envPass)) {
        authRateLimiter.recordFailure(clientKey);
        res.status(401).json({ error: 'Invalid administrator password.' });
        return;
      }
      authRateLimiter.reset(clientKey);
      const session = issueAdminToken();
      res.json({ token: session.token, expiresAt: session.expiresAt });
      return;
    }

    const storedHash = await getAdminPasswordHash();
    if (!storedHash) {
      res.status(409).json({ error: 'Owner password setup has not been completed yet.' });
      return;
    }
    if (!verifyPasswordHash(password, storedHash)) {
      authRateLimiter.recordFailure(clientKey);
      res.status(401).json({ error: 'Invalid administrator password.' });
      return;
    }
    authRateLimiter.reset(clientKey);
    const session = issueAdminToken();
    res.json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/admin/logout', requireAdminAuth, (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      revokeAdminToken(token);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/change-password', requireAdminAuth, async (req, res) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      res.status(400).json({
        error: 'Administrator password is managed by server environment secret ADMIN_PASSWORD.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';
    const existingHash = await getAdminPasswordHash();
    if (!existingHash || !verifyPasswordHash(currentPassword, existingHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    await setAdminPasswordHash(hashPassword(newPassword));
    res.json({ ok: true });
  });

  // Protected Admin Endpoints
  app.get('/api/admin/dashboard', requireAdminAuth, async (_req, res) => {
    try {
      const [
        profile,
        emailConfig,
        categories,
        products,
        content,
        gallery,
        customerEnquiries,
        dealerEnquiries,
        contactMessages,
      ] = await Promise.all([
        getProfile(),
        getEmailConfig(),
        getCategories(),
        getProducts(true),
        getContent(),
        getGallery(),
        getCustomerEnquiries(),
        getDealerEnquiries(),
        getContactMessages(),
      ]);
      res.json({
        dbMode: getDbMode(),
        databaseStatus: getDatabaseStatus(),
        securityStatus: {
          adminPasswordEnvConfigured: Boolean((process.env.ADMIN_PASSWORD || '').trim()),
          sessionSecretEnvConfigured: isSessionSecretConfigured(),
          passwordHashing: 'scrypt' as const,
        },
        smtpStatus: getSmtpRuntimeStatus(),
        profile,
        emailConfig,
        categories,
        products,
        content,
        gallery,
        customerEnquiries,
        dealerEnquiries,
        contactMessages,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load admin dashboard data.' });
    }
  });

  app.put('/api/admin/email-config', requireAdminAuth, async (req, res) => {
    const parsed = validateEmailConfigInput((req.body || {}) as Record<string, unknown>);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const nextConfig = {
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    await updateEmailConfig(nextConfig);
    res.json({ emailConfig: nextConfig });
  });

  app.post('/api/admin/email-test', requireAdminAuth, async (req, res) => {
    const [profile, emailConfig] = await Promise.all([getProfile(), getEmailConfig()]);
    const requestedRecipient = cleanString(req.body?.toEmail, 160).toLowerCase();
    if (requestedRecipient && !isValidEmail(requestedRecipient)) {
      res.status(400).json({ error: 'Enter a valid recipient email address for the test.' });
      return;
    }
    const targetEmail =
      requestedRecipient ||
      emailConfig.businessGmail ||
      (process.env.BUSINESS_NOTIFICATION_EMAIL || '').trim() ||
      (process.env.SMTP_USER || '').trim();

    const result = await sendTestNotificationEmail({
      toEmail: targetEmail,
      senderName: emailConfig.senderName,
      profile,
    });
    if (result.ok === false) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.put('/api/admin/profile', requireAdminAuth, async (req, res) => {
    const b = (req.body || {}) as Record<string, unknown>;
    const rawLat = b.mapsLat;
    const rawLng = b.mapsLng;
    const parsedLat =
      typeof rawLat === 'number' || (typeof rawLat === 'string' && rawLat.trim() !== '')
        ? Number(rawLat)
        : NaN;
    const parsedLng =
      typeof rawLng === 'number' || (typeof rawLng === 'string' && rawLng.trim() !== '')
        ? Number(rawLng)
        : NaN;
    const defaultLat = Number.isFinite(parsedLat) ? parsedLat : 12.0038;
    const defaultLng = Number.isFinite(parsedLng) ? parsedLng : 77.3963;
    const mapsUrl = cleanString(b.mapsUrl, 400);
    if (mapsUrl && !validateSafeMediaUrl(mapsUrl)) {
      res.status(400).json({ error: 'Invalid Google Maps URL.' });
      return;
    }

    const nextProfile: CompanyProfile = {
      companyName: cleanString(b.companyName, 160),
      brandName: cleanString(b.brandName, 80) || 'VAJRA',
      ownerName: cleanString(b.ownerName, 120),
      fullAddress: cleanString(b.fullAddress, 300),
      villageTown: cleanString(b.villageTown, 120),
      pinCode: cleanString(b.pinCode, 12),
      district: cleanString(b.district, 100),
      state: cleanString(b.state, 100),
      country: cleanString(b.country, 100) || 'India',
      contactNumber: cleanString(b.contactNumber, 30),
      whatsappNumber: cleanString(b.whatsappNumber, 30),
      emailAddress: cleanString(b.emailAddress, 160),
      mapsLabel: cleanString(b.mapsLabel, 160),
      mapsLat: defaultLat,
      mapsLng: defaultLng,
      mapsUrl,
    };
    await updateProfile(nextProfile);
    res.json({ profile: nextProfile });
  });

  app.put('/api/admin/content', requireAdminAuth, async (req, res) => {
    const b = (req.body || {}) as Partial<WebsiteContent>;
    const current = await getContent();
    const next: WebsiteContent = {
      heroTagline: cleanString(b.heroTagline ?? current.heroTagline, 120),
      heroHeadline: cleanString(b.heroHeadline ?? current.heroHeadline, 200),
      heroSubheadline: cleanString(b.heroSubheadline ?? current.heroSubheadline, 600),
      heroPrimaryCta: cleanString(b.heroPrimaryCta ?? current.heroPrimaryCta, 60),
      heroSecondaryCta: cleanString(b.heroSecondaryCta ?? current.heroSecondaryCta, 60),
      aboutTitle: cleanString(b.aboutTitle ?? current.aboutTitle, 200),
      aboutIntro: cleanString(b.aboutIntro ?? current.aboutIntro, 800),
      aboutOverview: cleanString(b.aboutOverview ?? current.aboutOverview, 800),
      aboutBusinessInfo: cleanString(b.aboutBusinessInfo ?? current.aboutBusinessInfo, 800),
      whyChoose: Array.isArray(b.whyChoose)
        ? b.whyChoose.slice(0, 8).map((item, idx) => ({
            id: cleanString(item?.id, 40) || `wc-${idx}`,
            title: cleanString(item?.title, 100),
            description: cleanString(item?.description, 400),
          }))
        : current.whyChoose,
      usageGuides: Array.isArray(b.usageGuides)
        ? b.usageGuides.slice(0, 12).map((guide, idx) => ({
            id: cleanString(guide?.id, 40) || `guide-${idx}`,
            productName: cleanString(guide?.productName, 120),
            surfacePrep: cleanString(guide?.surfacePrep, 500),
            steps: cleanStringArray(guide?.steps, 10, 300),
            safetyNotes: cleanStringArray(guide?.safetyNotes, 10, 300),
          }))
        : current.usageGuides,
    };
    await updateContent(next);
    res.json({ content: next });
  });

  app.post('/api/admin/categories', requireAdminAuth, async (req, res) => {
    const name = cleanString(req.body?.name, 100);
    const description = cleanString(req.body?.description, 300);
    if (name.length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const categories = await getCategories();
    const id = cleanString(req.body?.id, 60) || `cat-${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const saved = await saveCategory({
      id,
      name,
      slug,
      description,
      order: Number(req.body?.order) || categories.length + 1,
    });
    res.json({ category: saved });
  });

  app.delete('/api/admin/categories/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteCategory(cleanString(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/products', requireAdminAuth, async (req, res) => {
    const b = (req.body || {}) as Record<string, unknown>;
    const name = cleanString(b.name, 140);
    const categoryName = cleanString(b.categoryName, 120);
    const categoryId = cleanString(b.categoryId, 80) || 'cat-custom';
    const image = cleanString(b.image, 400) || '/src/assets/images/vajra_tile_adhesive_1796290764570.jpg';
    if (name.length < 2 || !categoryName) {
      res.status(400).json({ error: 'Product name and category are required.' });
      return;
    }
    if (!validateSafeMediaUrl(image)) {
      res.status(400).json({ error: 'Invalid product image path.' });
      return;
    }

    const product: Product = {
      id: cleanString(b.id, 80) || `prod-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      categoryId,
      categoryName,
      name,
      image,
      description: cleanString(b.description, 800),
      features: cleanStringArray(b.features, 12, 220),
      availableSizes: cleanStringArray(b.availableSizes, 10, 80),
      packagingInfo: cleanString(b.packagingInfo, 300),
      usageInstructions: cleanString(b.usageInstructions, 800),
      price: cleanString(b.price, 80) || 'Price on Request',
      status: b.status === 'active' ? 'active' : 'draft',
      updatedAt: new Date().toISOString(),
    };
    const saved = await saveProduct(product);
    res.json({ product: saved });
  });

  app.patch('/api/admin/products/:id/status', requireAdminAuth, async (req, res) => {
    const id = cleanString(req.params.id, 80);
    const status = req.body?.status === 'active' ? 'active' : 'draft';
    const products = await getProducts(true);
    const existing = products.find((p) => p.id === id);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const updated: Product = { ...existing, status, updatedAt: new Date().toISOString() };
    await saveProduct(updated);
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteProduct(cleanString(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/upload', requireAdminAuth, upload.single('image'), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'No image file uploaded.' });
      return;
    }
    try {
      const fd = fs.openSync(req.file.path, 'r');
      const header = new Uint8Array(12);
      const bytesRead = fs.readSync(fd, header, 0, 12, 0);
      fs.closeSync(fd);
      if (bytesRead < 12 || !validateImageMagicBytes(header, req.file.mimetype)) {
        fs.unlinkSync(req.file.path);
        res.status(400).json({ error: 'Uploaded file signature does not match permitted image format.' });
        return;
      }
      res.json({ url: `/uploads/${req.file.filename}` });
    } catch {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(400).json({ error: 'Unable to validate uploaded image.' });
    }
  });

  app.post('/api/admin/gallery', requireAdminAuth, async (req, res) => {
    const b = (req.body || {}) as Record<string, unknown>;
    const title = cleanString(b.title, 120);
    const imageUrl = cleanString(b.imageUrl, 400);
    const allowedCats: GalleryCategory[] = ['Product Packaging', 'Brand Visuals', 'Business Gallery'];
    const category = allowedCats.includes(b.category as GalleryCategory)
      ? (b.category as GalleryCategory)
      : 'Product Packaging';
    if (!title || !validateSafeMediaUrl(imageUrl)) {
      res.status(400).json({ error: 'Valid gallery title and image URL are required.' });
      return;
    }
    const saved = await saveGalleryItem({
      id: cleanString(b.id, 80) || `gal-${Date.now()}`,
      title,
      category,
      imageUrl,
      caption: cleanString(b.caption, 300),
      createdAt: new Date().toISOString(),
    });
    res.json({ item: saved });
  });

  app.delete('/api/admin/gallery/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteGalleryItem(cleanString(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/customer/:id', requireAdminAuth, async (req, res) => {
    const allowed = ['New', 'Contacted', 'Quoted', 'Closed'] as const;
    const status = req.body?.status;
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const ok = await updateCustomerEnquiryStatus(cleanString(req.params.id, 80), status);
    if (!ok) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/dealer/:id', requireAdminAuth, async (req, res) => {
    const allowed = ['New', 'Under Review', 'Approved', 'Archived'] as const;
    const status = req.body?.status;
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const ok = await updateDealerEnquiryStatus(cleanString(req.params.id, 80), status);
    if (!ok) {
      res.status(404).json({ error: 'Dealer application not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/contact/:id', requireAdminAuth, async (req, res) => {
    const allowed = ['New', 'Replied', 'Archived'] as const;
    const status = req.body?.status;
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const ok = await updateContactMessageStatus(cleanString(req.params.id, 80), status);
    if (!ok) {
      res.status(404).json({ error: 'Contact message not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/enquiries/customer/:id/resend-email', requireAdminAuth, async (req, res) => {
    const id = cleanString(req.params.id, 80);
    const enquiry = await getCustomerEnquiryById(id);
    if (!enquiry) {
      res.status(404).json({ error: 'Customer enquiry not found.' });
      return;
    }
    const [profile, emailConfig] = await Promise.all([getProfile(), getEmailConfig()]);
    const emailStatus = await sendCustomerEnquiryEmails({ enquiry, profile, emailConfig });
    await updateCustomerEnquiryEmailStatus(id, emailStatus);
    res.json({ ok: true, emailNotification: emailStatus });
  });

  app.delete('/api/admin/enquiries/customer/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteCustomerEnquiry(cleanString(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Customer enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/enquiries/dealer/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteDealerEnquiry(cleanString(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Dealer application not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/enquiries/contact/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteContactMessage(cleanString(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Contact message not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Explicit JSON 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Error handler for multer / unexpected API errors
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    res.status(400).json({ error: err.message || 'Bad request.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VAJRA server running on http://0.0.0.0:${PORT} (db=${getDbMode()})`);
  });
}

startServer();
