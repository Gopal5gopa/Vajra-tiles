export type ProductStatus = 'active' | 'draft';

export type CustomerEnquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Closed';
export type DealerEnquiryStatus = 'New' | 'Under Review' | 'Approved' | 'Archived';
export type ContactMessageStatus = 'New' | 'Replied' | 'Archived';

export type GalleryCategory = 'Product Packaging' | 'Brand Visuals' | 'Business Gallery';

export interface CompanyProfile {
  companyName: string;
  brandName: string;
  ownerName: string;
  fullAddress: string;
  villageTown: string;
  pinCode: string;
  district: string;
  state: string;
  country: string;
  contactNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  mapsLabel: string;
  mapsLat: number;
  mapsLng: number;
  mapsUrl: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface Product {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  image: string;
  description: string;
  features: string[];
  availableSizes: string[];
  packagingInfo: string;
  usageInstructions: string;
  price: string;
  status: ProductStatus;
  updatedAt: string;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
}

export interface UsageGuide {
  id: string;
  productName: string;
  surfacePrep: string;
  steps: string[];
  safetyNotes: string[];
}

export interface WebsiteContent {
  heroTagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutTitle: string;
  aboutIntro: string;
  aboutOverview: string;
  aboutBusinessInfo: string;
  whyChoose: WhyChooseItem[];
  usageGuides: UsageGuide[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption: string;
  createdAt: string;
}

export interface EnquiryEmailStatus {
  businessEmailSent: boolean;
  customerEmailSent: boolean;
  recipientGmail: string;
  sentAt: string | null;
  error?: string;
}

export interface EmailConfig {
  businessGmail: string;
  senderName: string;
  enableBusinessAlerts: boolean;
  enableCustomerConfirmation: boolean;
  updatedAt: string;
}

export interface SmtpRuntimeStatus {
  configured: boolean;
  host: string;
  port: number;
  secure: boolean;
  userMasked: string;
}

export interface DatabaseStatus {
  mode: 'mongodb' | 'local';
  uriConfigured: boolean;
  dbName: string;
  error: string | null;
}

export interface SecurityStatus {
  adminPasswordEnvConfigured: boolean;
  sessionSecretEnvConfigured: boolean;
  passwordHashing: 'scrypt';
}

export interface CustomerEnquiry {
  id: string;
  customerName: string;
  customerEmail: string;
  phoneNumber: string;
  whatsappNumber: string;
  productSelection: string;
  requiredQuantity: string;
  address: string;
  pinCode: string;
  district: string;
  state: string;
  additionalMessage: string;
  status: CustomerEnquiryStatus;
  emailNotification?: EnquiryEmailStatus;
  createdAt: string;
}

export interface DealerEnquiry {
  id: string;
  dealerName: string;
  businessName: string;
  mobileNumber: string;
  address: string;
  pinCode: string;
  district: string;
  state: string;
  message: string;
  status: DealerEnquiryStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  contactInfo: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
}

export interface PublicBootstrapData {
  profile: CompanyProfile;
  categories: ProductCategory[];
  products: Product[];
  draftCategoryNames: string[];
  content: WebsiteContent;
  gallery: GalleryItem[];
}
