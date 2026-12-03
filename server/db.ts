import fs from 'node:fs';
import path from 'node:path';
import { MongoClient, type Db } from 'mongodb';
import type {
  CompanyProfile,
  ContactMessage,
  CustomerEnquiry,
  DealerEnquiry,
  EmailConfig,
  EnquiryEmailStatus,
  GalleryItem,
  Product,
  ProductCategory,
  WebsiteContent,
} from '../src/types/vajra';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONTENT,
  DEFAULT_EMAIL_CONFIG,
  DEFAULT_GALLERY,
  DEFAULT_PROFILE,
  DEFAULT_PRODUCTS,
} from './seedData';

export interface LocalStoreState {
  adminPasswordHash: string | null;
  profile: CompanyProfile;
  emailConfig: EmailConfig;
  categories: ProductCategory[];
  products: Product[];
  content: WebsiteContent;
  gallery: GalleryItem[];
  customerEnquiries: CustomerEnquiry[];
  dealerEnquiries: DealerEnquiry[];
  contactMessages: ContactMessage[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'vajra-db.json');

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let mongoConnectionError: string | null = null;

export function scrubMongoSecrets(message: string): string {
  return message.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://[redacted]@');
}

function upgradeLegacyTileAdhesive(products: Product[]): Product[] {
  const hasC1 = products.some((p) => p.id === 'prod-vajra-c1-tile-adhesive');
  const hasC2 = products.some((p) => p.id === 'prod-vajra-c2-tile-adhesive');
  if (hasC1 && hasC2) return products;

  const onlyLegacy = products.some((p) => p.id === 'prod-vajra-tile-adhesive');
  if (!onlyLegacy) return products;

  const c1 = DEFAULT_PRODUCTS.find((p) => p.id === 'prod-vajra-c1-tile-adhesive');
  const c2 = DEFAULT_PRODUCTS.find((p) => p.id === 'prod-vajra-c2-tile-adhesive');
  const remaining = products.filter((p) => p.id !== 'prod-vajra-tile-adhesive');
  return [c1, c2, ...remaining].filter((p): p is Product => Boolean(p));
}

function createDefaultState(): LocalStoreState {
  return {
    adminPasswordHash: null,
    profile: structuredClone(DEFAULT_PROFILE),
    emailConfig: structuredClone(DEFAULT_EMAIL_CONFIG),
    categories: structuredClone(DEFAULT_CATEGORIES),
    products: structuredClone(DEFAULT_PRODUCTS),
    content: structuredClone(DEFAULT_CONTENT),
    gallery: structuredClone(DEFAULT_GALLERY),
    customerEnquiries: [],
    dealerEnquiries: [],
    contactMessages: [],
  };
}

function readLocalState(): LocalStoreState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createDefaultState();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    const fallback = createDefaultState();
    return {
      adminPasswordHash: parsed.adminPasswordHash ?? null,
      profile: parsed.profile ?? fallback.profile,
      emailConfig: parsed.emailConfig ?? fallback.emailConfig,
      categories: parsed.categories ?? fallback.categories,
      products: upgradeLegacyTileAdhesive(parsed.products ?? fallback.products),
      content: parsed.content ?? fallback.content,
      gallery: parsed.gallery ?? fallback.gallery,
      customerEnquiries: parsed.customerEnquiries ?? [],
      dealerEnquiries: parsed.dealerEnquiries ?? [],
      contactMessages: parsed.contactMessages ?? [],
    };
  } catch {
    const initial = createDefaultState();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

let localWriteQueue: Promise<void> = Promise.resolve();

function withLocalLock<T>(fn: () => T): Promise<T> {
  const next = localWriteQueue.then(() => fn());
  localWriteQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function writeLocalState(state: LocalStoreState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function readExistingLocalStateForMigration(): LocalStoreState | null {
  if (!fs.existsSync(DATA_FILE)) return null;
  try {
    return readLocalState();
  } catch {
    return null;
  }
}

export async function initDatabase(): Promise<'mongodb' | 'local'> {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    mongoConnectionError = null;
    readLocalState();
    return 'local';
  }
  try {
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await mongoClient.connect();
    mongoDb = mongoClient.db(process.env.MONGODB_DB_NAME || 'vajra_chemicals');
    mongoConnectionError = null;
    await seedMongoIfEmpty(mongoDb);
    return 'mongodb';
  } catch (err) {
    const safeMsg = scrubMongoSecrets((err as Error).message || 'Unable to connect to MongoDB.');
    mongoConnectionError = safeMsg;
    console.warn('MongoDB connection unavailable, using local JSON store:', safeMsg);
    mongoClient = null;
    mongoDb = null;
    readLocalState();
    return 'local';
  }
}

async function seedMongoIfEmpty(db: Db): Promise<void> {
  try {
    await Promise.all([
      db.collection('categories').createIndex({ id: 1 }, { unique: true }),
      db.collection('products').createIndex({ id: 1 }, { unique: true }),
      db.collection('gallery').createIndex({ id: 1 }, { unique: true }),
      db.collection('customer_enquiries').createIndex({ id: 1 }, { unique: true }),
      db.collection('customer_enquiries').createIndex({ createdAt: -1 }),
      db.collection('dealer_enquiries').createIndex({ id: 1 }, { unique: true }),
      db.collection('dealer_enquiries').createIndex({ createdAt: -1 }),
      db.collection('contact_messages').createIndex({ id: 1 }, { unique: true }),
      db.collection('contact_messages').createIndex({ createdAt: -1 }),
    ]);
  } catch {
    // Non-fatal if index already exists with different options
  }

  const localMigration = readExistingLocalStateForMigration();
  const settingsCol = db.collection('settings');

  const existingAdmin = await settingsCol.findOne({ _id: 'admin_auth' as unknown as never });
  if (!existingAdmin && localMigration?.adminPasswordHash) {
    await settingsCol.insertOne({
      _id: 'admin_auth' as unknown as never,
      hash: localMigration.adminPasswordHash,
      updatedAt: new Date().toISOString(),
    });
  }

  const existingProfile = await settingsCol.findOne({ _id: 'profile' as unknown as never });
  if (!existingProfile) {
    await settingsCol.insertOne({
      _id: 'profile' as unknown as never,
      data: localMigration?.profile || DEFAULT_PROFILE,
    });
  }
  const existingEmailConfig = await settingsCol.findOne({ _id: 'email_config' as unknown as never });
  if (!existingEmailConfig) {
    await settingsCol.insertOne({
      _id: 'email_config' as unknown as never,
      data: localMigration?.emailConfig || DEFAULT_EMAIL_CONFIG,
    });
  }
  const existingContent = await settingsCol.findOne({ _id: 'content' as unknown as never });
  if (!existingContent) {
    await settingsCol.insertOne({
      _id: 'content' as unknown as never,
      data: localMigration?.content || DEFAULT_CONTENT,
    });
  }
  if ((await db.collection('categories').countDocuments()) === 0) {
    const cats = localMigration?.categories?.length ? localMigration.categories : DEFAULT_CATEGORIES;
    await db.collection('categories').insertMany(cats);
  }
  const existingProductsCount = await db.collection('products').countDocuments();
  if (existingProductsCount === 0) {
    const prods = localMigration?.products?.length ? localMigration.products : DEFAULT_PRODUCTS;
    await db.collection('products').insertMany(prods);
  } else {
    const legacy = await db.collection('products').findOne({ id: 'prod-vajra-tile-adhesive' });
    const hasC1 = await db.collection('products').findOne({ id: 'prod-vajra-c1-tile-adhesive' });
    const hasC2 = await db.collection('products').findOne({ id: 'prod-vajra-c2-tile-adhesive' });
    if (legacy && !hasC1 && !hasC2) {
      await db.collection('products').deleteOne({ id: 'prod-vajra-tile-adhesive' });
      const c1 = DEFAULT_PRODUCTS.find((p) => p.id === 'prod-vajra-c1-tile-adhesive');
      const c2 = DEFAULT_PRODUCTS.find((p) => p.id === 'prod-vajra-c2-tile-adhesive');
      const inserts = [c1, c2].filter((p): p is Product => Boolean(p));
      if (inserts.length > 0) {
        await db.collection('products').insertMany(inserts);
      }
    }
  }
  if ((await db.collection('gallery').countDocuments()) === 0) {
    const gal = localMigration?.gallery?.length ? localMigration.gallery : DEFAULT_GALLERY;
    await db.collection('gallery').insertMany(gal);
  }
  if (
    localMigration?.customerEnquiries?.length &&
    (await db.collection('customer_enquiries').countDocuments()) === 0
  ) {
    await db.collection('customer_enquiries').insertMany(localMigration.customerEnquiries);
  }
  if (
    localMigration?.dealerEnquiries?.length &&
    (await db.collection('dealer_enquiries').countDocuments()) === 0
  ) {
    await db.collection('dealer_enquiries').insertMany(localMigration.dealerEnquiries);
  }
  if (
    localMigration?.contactMessages?.length &&
    (await db.collection('contact_messages').countDocuments()) === 0
  ) {
    await db.collection('contact_messages').insertMany(localMigration.contactMessages);
  }
}

export function getDbMode(): 'mongodb' | 'local' {
  return mongoDb ? 'mongodb' : 'local';
}

export function getDatabaseStatus() {
  return {
    mode: getDbMode(),
    uriConfigured: Boolean((process.env.MONGODB_URI || '').trim()),
    dbName: process.env.MONGODB_DB_NAME || 'vajra_chemicals',
    error: mongoConnectionError,
  };
}

export async function getAdminPasswordHash(): Promise<string | null> {
  if (mongoDb) {
    const doc = await mongoDb.collection('settings').findOne({ _id: 'admin_auth' as unknown as never });
    return typeof doc?.hash === 'string' ? doc.hash : null;
  }
  return readLocalState().adminPasswordHash;
}

export async function setAdminPasswordHash(hash: string): Promise<void> {
  if (mongoDb) {
    await mongoDb.collection('settings').updateOne(
      { _id: 'admin_auth' as unknown as never },
      { $set: { hash, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );
    return;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.adminPasswordHash = hash;
    writeLocalState(state);
  });
}

export async function getProfile(): Promise<CompanyProfile> {
  if (mongoDb) {
    const doc = await mongoDb.collection('settings').findOne({ _id: 'profile' as unknown as never });
    return (doc?.data as CompanyProfile) || DEFAULT_PROFILE;
  }
  return readLocalState().profile;
}

export async function updateProfile(profile: CompanyProfile): Promise<CompanyProfile> {
  if (mongoDb) {
    await mongoDb.collection('settings').updateOne(
      { _id: 'profile' as unknown as never },
      { $set: { data: profile } },
      { upsert: true }
    );
    return profile;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.profile = profile;
    writeLocalState(state);
    return profile;
  });
}

export async function getEmailConfig(): Promise<EmailConfig> {
  const envDefaultGmail =
    (process.env.BUSINESS_NOTIFICATION_EMAIL || '').trim() ||
    (process.env.SMTP_USER || '').trim();
  let config: EmailConfig;
  if (mongoDb) {
    const doc = await mongoDb.collection('settings').findOne({ _id: 'email_config' as unknown as never });
    config = (doc?.data as EmailConfig) || { ...DEFAULT_EMAIL_CONFIG };
  } else {
    config = { ...readLocalState().emailConfig };
  }
  if (!config.businessGmail && envDefaultGmail) {
    config.businessGmail = envDefaultGmail;
  }
  return config;
}

export async function updateEmailConfig(emailConfig: EmailConfig): Promise<EmailConfig> {
  if (mongoDb) {
    await mongoDb.collection('settings').updateOne(
      { _id: 'email_config' as unknown as never },
      { $set: { data: emailConfig } },
      { upsert: true }
    );
    return emailConfig;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.emailConfig = emailConfig;
    writeLocalState(state);
    return emailConfig;
  });
}

export async function getContent(): Promise<WebsiteContent> {
  if (mongoDb) {
    const doc = await mongoDb.collection('settings').findOne({ _id: 'content' as unknown as never });
    return (doc?.data as WebsiteContent) || DEFAULT_CONTENT;
  }
  return readLocalState().content;
}

export async function updateContent(content: WebsiteContent): Promise<WebsiteContent> {
  if (mongoDb) {
    await mongoDb.collection('settings').updateOne(
      { _id: 'content' as unknown as never },
      { $set: { data: content } },
      { upsert: true }
    );
    return content;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.content = content;
    writeLocalState(state);
    return content;
  });
}

export async function getCategories(): Promise<ProductCategory[]> {
  if (mongoDb) {
    const docs = await mongoDb.collection<ProductCategory>('categories').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();
    return docs;
  }
  return [...readLocalState().categories].sort((a, b) => a.order - b.order);
}

export async function saveCategory(category: ProductCategory): Promise<ProductCategory> {
  if (mongoDb) {
    await mongoDb.collection('categories').updateOne({ id: category.id }, { $set: category }, { upsert: true });
    return category;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const idx = state.categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) {
      state.categories[idx] = category;
    } else {
      state.categories.push(category);
    }
    writeLocalState(state);
    return category;
  });
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('categories').deleteOne({ id });
    return res.deletedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const next = state.categories.filter((c) => c.id !== id);
    if (next.length === state.categories.length) return false;
    state.categories = next;
    writeLocalState(state);
    return true;
  });
}

export async function getProducts(includeDrafts: boolean): Promise<Product[]> {
  if (mongoDb) {
    const filter = includeDrafts ? {} : { status: 'active' as const };
    return mongoDb.collection<Product>('products').find(filter, { projection: { _id: 0 } }).toArray();
  }
  const all = readLocalState().products;
  return includeDrafts ? all : all.filter((p) => p.status === 'active');
}

export async function saveProduct(product: Product): Promise<Product> {
  if (mongoDb) {
    await mongoDb.collection('products').updateOne({ id: product.id }, { $set: product }, { upsert: true });
    return product;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const idx = state.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      state.products[idx] = product;
    } else {
      state.products.unshift(product);
    }
    writeLocalState(state);
    return product;
  });
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('products').deleteOne({ id });
    return res.deletedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const next = state.products.filter((p) => p.id !== id);
    if (next.length === state.products.length) return false;
    state.products = next;
    writeLocalState(state);
    return true;
  });
}

export async function getGallery(): Promise<GalleryItem[]> {
  if (mongoDb) {
    return mongoDb.collection<GalleryItem>('gallery').find({}, { projection: { _id: 0 } }).toArray();
  }
  return readLocalState().gallery;
}

export async function saveGalleryItem(item: GalleryItem): Promise<GalleryItem> {
  if (mongoDb) {
    await mongoDb.collection('gallery').updateOne({ id: item.id }, { $set: item }, { upsert: true });
    return item;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const idx = state.gallery.findIndex((g) => g.id === item.id);
    if (idx >= 0) {
      state.gallery[idx] = item;
    } else {
      state.gallery.unshift(item);
    }
    writeLocalState(state);
    return item;
  });
}

export async function deleteGalleryItem(id: string): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('gallery').deleteOne({ id });
    return res.deletedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const next = state.gallery.filter((g) => g.id !== id);
    if (next.length === state.gallery.length) return false;
    state.gallery = next;
    writeLocalState(state);
    return true;
  });
}

export async function addCustomerEnquiry(enquiry: CustomerEnquiry): Promise<CustomerEnquiry> {
  if (mongoDb) {
    await mongoDb.collection('customer_enquiries').insertOne(enquiry);
    return enquiry;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.customerEnquiries.unshift(enquiry);
    writeLocalState(state);
    return enquiry;
  });
}

export async function getCustomerEnquiries(): Promise<CustomerEnquiry[]> {
  if (mongoDb) {
    return mongoDb.collection<CustomerEnquiry>('customer_enquiries').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
  }
  return readLocalState().customerEnquiries;
}

export async function getCustomerEnquiryById(id: string): Promise<CustomerEnquiry | null> {
  if (mongoDb) {
    return mongoDb.collection<CustomerEnquiry>('customer_enquiries').findOne({ id }, { projection: { _id: 0 } });
  }
  return readLocalState().customerEnquiries.find((e) => e.id === id) || null;
}

export async function deleteCustomerEnquiry(id: string): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('customer_enquiries').deleteOne({ id });
    return res.deletedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const next = state.customerEnquiries.filter((e) => e.id !== id);
    if (next.length === state.customerEnquiries.length) return false;
    state.customerEnquiries = next;
    writeLocalState(state);
    return true;
  });
}

export async function updateCustomerEnquiryStatus(
  id: string,
  status: CustomerEnquiry['status']
): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('customer_enquiries').updateOne({ id }, { $set: { status } });
    return res.matchedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const item = state.customerEnquiries.find((e) => e.id === id);
    if (!item) return false;
    item.status = status;
    writeLocalState(state);
    return true;
  });
}

export async function updateCustomerEnquiryEmailStatus(
  id: string,
  emailNotification: EnquiryEmailStatus
): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('customer_enquiries').updateOne(
      { id },
      { $set: { emailNotification } }
    );
    return res.matchedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const item = state.customerEnquiries.find((e) => e.id === id);
    if (!item) return false;
    item.emailNotification = emailNotification;
    writeLocalState(state);
    return true;
  });
}

export async function addDealerEnquiry(enquiry: DealerEnquiry): Promise<DealerEnquiry> {
  if (mongoDb) {
    await mongoDb.collection('dealer_enquiries').insertOne(enquiry);
    return enquiry;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.dealerEnquiries.unshift(enquiry);
    writeLocalState(state);
    return enquiry;
  });
}

export async function getDealerEnquiries(): Promise<DealerEnquiry[]> {
  if (mongoDb) {
    return mongoDb.collection<DealerEnquiry>('dealer_enquiries').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
  }
  return readLocalState().dealerEnquiries;
}

export async function updateDealerEnquiryStatus(
  id: string,
  status: DealerEnquiry['status']
): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('dealer_enquiries').updateOne({ id }, { $set: { status } });
    return res.matchedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const item = state.dealerEnquiries.find((e) => e.id === id);
    if (!item) return false;
    item.status = status;
    writeLocalState(state);
    return true;
  });
}

export async function deleteDealerEnquiry(id: string): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('dealer_enquiries').deleteOne({ id });
    return res.deletedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const next = state.dealerEnquiries.filter((e) => e.id !== id);
    if (next.length === state.dealerEnquiries.length) return false;
    state.dealerEnquiries = next;
    writeLocalState(state);
    return true;
  });
}

export async function addContactMessage(message: ContactMessage): Promise<ContactMessage> {
  if (mongoDb) {
    await mongoDb.collection('contact_messages').insertOne(message);
    return message;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    state.contactMessages.unshift(message);
    writeLocalState(state);
    return message;
  });
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  if (mongoDb) {
    return mongoDb.collection<ContactMessage>('contact_messages').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
  }
  return readLocalState().contactMessages;
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactMessage['status']
): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('contact_messages').updateOne({ id }, { $set: { status } });
    return res.matchedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const item = state.contactMessages.find((e) => e.id === id);
    if (!item) return false;
    item.status = status;
    writeLocalState(state);
    return true;
  });
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  if (mongoDb) {
    const res = await mongoDb.collection('contact_messages').deleteOne({ id });
    return res.deletedCount > 0;
  }
  return withLocalLock(() => {
    const state = readLocalState();
    const next = state.contactMessages.filter((e) => e.id !== id);
    if (next.length === state.contactMessages.length) return false;
    state.contactMessages = next;
    writeLocalState(state);
    return true;
  });
}
