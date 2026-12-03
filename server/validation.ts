export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationError {
  ok: false;
  error: string;
}

export function cleanString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

export function cleanStringArray(val: unknown, maxItems = 20, maxLen = 200): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanString(item, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function isValidPin(pin: string): boolean {
  return /^\d{6}$/.test(pin.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 160 || /[\r\n\s]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateSafeMediaUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function containsLetters(value: string): boolean {
  return /\p{L}/u.test(value);
}

export function isHoneypotTripped(body: Record<string, unknown>): boolean {
  return cleanString(body.website, 200).length > 0;
}

export function validateImageMagicBytes(
  headerBytes: Uint8Array,
  mimeType: string
): boolean {
  if (headerBytes.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return headerBytes[0] === 0xff && headerBytes[1] === 0xd8 && headerBytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      headerBytes[0] === 0x89 &&
      headerBytes[1] === 0x50 &&
      headerBytes[2] === 0x4e &&
      headerBytes[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    const riff = String.fromCharCode(
      headerBytes[0],
      headerBytes[1],
      headerBytes[2],
      headerBytes[3]
    );
    const webp = String.fromCharCode(
      headerBytes[8],
      headerBytes[9],
      headerBytes[10],
      headerBytes[11]
    );
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

export function validateCustomerEnquiryInput(
  body: Record<string, unknown>
): ValidationResult<{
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
}> | ValidationError {
  if (isHoneypotTripped(body)) {
    return { ok: false, error: 'Automated submission rejected.' };
  }
  const customerName = cleanString(body.customerName, 120);
  const customerEmail = cleanString(body.customerEmail, 160).toLowerCase();
  const phoneNumber = cleanString(body.phoneNumber, 25);
  const whatsappNumber = cleanString(body.whatsappNumber, 25);
  const productSelection = cleanString(body.productSelection, 120);
  const requiredQuantity = cleanString(body.requiredQuantity, 80);
  const address = cleanString(body.address, 300);
  const pinCode = cleanString(body.pinCode, 10);
  const district = cleanString(body.district, 100);
  const state = cleanString(body.state, 100);
  const additionalMessage = cleanString(body.additionalMessage, 1000);

  if (customerName.length < 2 || !containsLetters(customerName)) {
    return { ok: false, error: 'Enter a valid customer name.' };
  }
  if (!isValidEmail(customerEmail)) {
    return { ok: false, error: 'Enter a valid customer email address.' };
  }
  if (!isValidPhone(phoneNumber)) return { ok: false, error: 'Enter a valid 10-digit phone number.' };
  if (whatsappNumber && !isValidPhone(whatsappNumber)) {
    return { ok: false, error: 'Enter a valid WhatsApp number.' };
  }
  if (!productSelection) return { ok: false, error: 'Please select a VAJRA product.' };
  if (!requiredQuantity) return { ok: false, error: 'Please enter the required quantity.' };
  if (address.length < 4 || !containsLetters(address)) {
    return { ok: false, error: 'Full delivery/site address is required.' };
  }
  if (!isValidPin(pinCode)) return { ok: false, error: 'Enter a valid 6-digit PIN code.' };
  if (!district || !containsLetters(district) || !state || !containsLetters(state)) {
    return { ok: false, error: 'Valid District and State names are required.' };
  }

  return {
    ok: true,
    data: {
      customerName,
      customerEmail,
      phoneNumber,
      whatsappNumber: whatsappNumber || phoneNumber,
      productSelection,
      requiredQuantity,
      address,
      pinCode,
      district,
      state,
      additionalMessage,
    },
  };
}

export function validateEmailConfigInput(
  body: Record<string, unknown>
): ValidationResult<{
  businessGmail: string;
  senderName: string;
  enableBusinessAlerts: boolean;
  enableCustomerConfirmation: boolean;
}> | ValidationError {
  const businessGmail = cleanString(body.businessGmail, 160).toLowerCase();
  const senderName = cleanString(body.senderName, 100) || 'VAJRA Tile Adhesive';
  const enableBusinessAlerts = body.enableBusinessAlerts !== false;
  const enableCustomerConfirmation = body.enableCustomerConfirmation !== false;

  if (businessGmail && !isValidEmail(businessGmail)) {
    return { ok: false, error: 'Enter a valid Gmail / notification email address.' };
  }
  if (enableBusinessAlerts && !businessGmail) {
    return { ok: false, error: 'Business Gmail address is required when alerts are enabled.' };
  }

  return {
    ok: true,
    data: {
      businessGmail,
      senderName,
      enableBusinessAlerts,
      enableCustomerConfirmation,
    },
  };
}

export function validateDealerEnquiryInput(
  body: Record<string, unknown>
): ValidationResult<{
  dealerName: string;
  businessName: string;
  mobileNumber: string;
  address: string;
  pinCode: string;
  district: string;
  state: string;
  message: string;
}> | ValidationError {
  if (isHoneypotTripped(body)) {
    return { ok: false, error: 'Automated submission rejected.' };
  }
  const dealerName = cleanString(body.dealerName, 120);
  const businessName = cleanString(body.businessName, 150);
  const mobileNumber = cleanString(body.mobileNumber, 25);
  const address = cleanString(body.address, 300);
  const pinCode = cleanString(body.pinCode, 10);
  const district = cleanString(body.district, 100);
  const state = cleanString(body.state, 100);
  const message = cleanString(body.message, 1000);

  if (dealerName.length < 2 || !containsLetters(dealerName)) {
    return { ok: false, error: 'Enter a valid dealer name.' };
  }
  if (businessName.length < 2 || !containsLetters(businessName)) {
    return { ok: false, error: 'Enter a valid business name.' };
  }
  if (!isValidPhone(mobileNumber)) return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
  if (address.length < 4 || !containsLetters(address)) {
    return { ok: false, error: 'Valid business address is required.' };
  }
  if (!isValidPin(pinCode)) return { ok: false, error: 'Enter a valid 6-digit PIN code.' };
  if (!district || !containsLetters(district) || !state || !containsLetters(state)) {
    return { ok: false, error: 'Valid District and State names are required.' };
  }

  return {
    ok: true,
    data: {
      dealerName,
      businessName,
      mobileNumber,
      address,
      pinCode,
      district,
      state,
      message,
    },
  };
}

export function validateContactInput(
  body: Record<string, unknown>
): ValidationResult<{
  name: string;
  contactInfo: string;
  subject: string;
  message: string;
}> | ValidationError {
  if (isHoneypotTripped(body)) {
    return { ok: false, error: 'Automated submission rejected.' };
  }
  const name = cleanString(body.name, 120);
  const contactInfo = cleanString(body.contactInfo, 150);
  const subject = cleanString(body.subject, 160);
  const message = cleanString(body.message, 1500);

  if (name.length < 2 || !containsLetters(name)) {
    return { ok: false, error: 'Enter a valid name.' };
  }
  if (contactInfo.length < 5) return { ok: false, error: 'Phone number or email is required.' };
  if (message.length < 5 || !containsLetters(message)) {
    return { ok: false, error: 'Please enter a valid message.' };
  }

  return {
    ok: true,
    data: {
      name,
      contactInfo,
      subject: subject || 'General Business Enquiry',
      message,
    },
  };
}
