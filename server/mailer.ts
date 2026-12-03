import nodemailer, { type Transporter } from 'nodemailer';
import type {
  CompanyProfile,
  ContactMessage,
  CustomerEnquiry,
  DealerEnquiry,
  EmailConfig,
  EnquiryEmailStatus,
  SmtpRuntimeStatus,
} from '../src/types/vajra';

export interface SmtpRuntimeConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  tlsRejectUnauthorized?: boolean;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, ' ').trim();
}

export function maskEmailAddress(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 1) return trimmed ? '***' : '';
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);
  return `${local[0]}***${local.slice(-1)}${domain}`;
}

export function getSmtpRuntimeConfig(): SmtpRuntimeConfig {
  const host = (process.env.SMTP_HOST || '').trim() || 'smtp.gmail.com';
  const parsedPort = Number(process.env.SMTP_PORT);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  const secureEnv = (process.env.SMTP_SECURE || '').trim().toLowerCase();
  const secure = secureEnv ? secureEnv === 'true' : port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = process.env.SMTP_PASS || '';
  return { host, port, secure, user, pass };
}

export function getSmtpRuntimeStatus(): SmtpRuntimeStatus {
  const cfg = getSmtpRuntimeConfig();
  return {
    configured: Boolean(cfg.user && cfg.pass),
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    userMasked: maskEmailAddress(cfg.user),
  };
}

export function createSmtpTransport(override?: Partial<SmtpRuntimeConfig>): Transporter {
  const base = getSmtpRuntimeConfig();
  const cfg: SmtpRuntimeConfig = { ...base, ...override };
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    ...(cfg.user && cfg.pass
      ? {
          auth: {
            user: cfg.user,
            pass: cfg.pass,
          },
        }
      : {}),
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    ...(cfg.tlsRejectUnauthorized === false ? { tls: { rejectUnauthorized: false } } : {}),
  });
}

export function buildBusinessNotificationEmail(
  enquiry: CustomerEnquiry,
  profile: CompanyProfile
): { subject: string; text: string; html: string } {
  const brand = sanitizeHeaderValue(profile.brandName || 'VAJRA');
  const subject = sanitizeHeaderValue(
    `New ${brand} Customer Enquiry: ${enquiry.productSelection} (${enquiry.customerName})`
  );

  const lines = [
    `New Customer Enquiry Received (${brand})`,
    `==========================================`,
    `Enquiry Reference: ${enquiry.id}`,
    `Submitted At:      ${enquiry.createdAt}`,
    ``,
    `Customer Details`,
    `----------------`,
    `Customer Name:     ${enquiry.customerName}`,
    `Customer Email:    ${enquiry.customerEmail}`,
    `Mobile Number:     ${enquiry.phoneNumber}`,
    `WhatsApp Number:   ${enquiry.whatsappNumber}`,
    ``,
    `Order Request`,
    `-------------`,
    `Product Name:      ${enquiry.productSelection}`,
    `Required Quantity: ${enquiry.requiredQuantity}`,
    ``,
    `Delivery Address`,
    `----------------`,
    `Address:           ${enquiry.address}`,
    `PIN Code:          ${enquiry.pinCode}`,
    `District:          ${enquiry.district}`,
    `State:             ${enquiry.state}`,
    ``,
    `Additional Message:`,
    enquiry.additionalMessage || '(None provided)',
  ];

  const rows: Array<[string, string]> = [
    ['Enquiry Reference', enquiry.id],
    ['Customer Name', enquiry.customerName],
    ['Customer Email', enquiry.customerEmail],
    ['Mobile Number', enquiry.phoneNumber],
    ['WhatsApp Number', enquiry.whatsappNumber],
    ['Product Name', enquiry.productSelection],
    ['Required Quantity', enquiry.requiredQuantity],
    ['Address', enquiry.address],
    ['PIN Code', enquiry.pinCode],
    ['District', enquiry.district],
    ['State', enquiry.state],
    ['Additional Message', enquiry.additionalMessage || 'None provided'],
  ];

  const htmlRows = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#334155;width:180px;vertical-align:top;background:#f8fafc;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;vertical-align:top;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" style="max-width:640px;width:100%;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #cbd5e1;border-collapse:collapse;">
      <tr>
        <td style="background:#0E2A8C;padding:20px 24px;color:#ffffff;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1px;color:#FACC15;text-transform:uppercase;">${escapeHtml(brand)} · Automatic Enquiry Alert</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#ffffff;">New Customer Enquiry Received</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px;">
          <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#334155;">
            A customer has submitted a product enquiry on the ${escapeHtml(brand)} website. Complete details are below:
          </p>
          <table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;font-size:13px;">
            ${htmlRows}
          </table>
          <p style="margin:18px 0 0;font-size:12px;color:#64748b;">
            Submitted at ${escapeHtml(new Date(enquiry.createdAt).toUTCString())}. Reply directly to this email to contact ${escapeHtml(enquiry.customerEmail)}.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text: lines.join('\n'), html };
}

export function buildCustomerConfirmationEmail(
  enquiry: CustomerEnquiry,
  profile: CompanyProfile
): { subject: string; text: string; html: string } {
  const brand = sanitizeHeaderValue(profile.brandName || 'VAJRA');
  const company = sanitizeHeaderValue(profile.companyName || `${brand} Tile Adhesive`);
  const subject = sanitizeHeaderValue(
    `Thank you for your ${brand} enquiry — Ref ${enquiry.id}`
  );

  const lines = [
    `Dear ${enquiry.customerName},`,
    ``,
    `Thank you for contacting ${brand}. We have received your product enquiry and our team will review your requirement shortly.`,
    ``,
    `Your Enquiry Summary`,
    `--------------------`,
    `Reference ID:      ${enquiry.id}`,
    `Product Name:      ${enquiry.productSelection}`,
    `Required Quantity: ${enquiry.requiredQuantity}`,
    `Mobile Number:     ${enquiry.phoneNumber}`,
    `Delivery Address:  ${enquiry.address}, ${enquiry.district}, ${enquiry.state} - ${enquiry.pinCode}`,
    ``,
    `Contact Details`,
    `---------------`,
    `${company}`,
    profile.contactNumber ? `Phone: ${profile.contactNumber}` : '',
    profile.emailAddress ? `Email: ${profile.emailAddress}` : '',
    ``,
    `Please keep your reference ID (${enquiry.id}) handy for follow-up.`,
  ].filter((l) => l !== '');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" style="max-width:600px;width:100%;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #cbd5e1;border-collapse:collapse;">
      <tr>
        <td style="background:#0E2A8C;padding:20px 24px;color:#ffffff;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1px;color:#FACC15;text-transform:uppercase;">${escapeHtml(brand)}</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#ffffff;">We Received Your Product Enquiry</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#1e293b;">
            Dear ${escapeHtml(enquiry.customerName)},
          </p>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
            Thank you for reaching out to ${escapeHtml(company)}. Your enquiry has been recorded in our system, and our team will contact you shortly regarding pricing and dispatch availability.
          </p>
          <table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;font-size:13px;">
            <tr>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;background:#f8fafc;width:160px;">Reference ID</td>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace;">${escapeHtml(enquiry.id)}</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;background:#f8fafc;">Product</td>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;">${escapeHtml(enquiry.productSelection)}</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;background:#f8fafc;">Quantity</td>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;">${escapeHtml(enquiry.requiredQuantity)}</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;background:#f8fafc;">Mobile Number</td>
              <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;">${escapeHtml(enquiry.phoneNumber)}</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;font-weight:600;background:#f8fafc;">Delivery Location</td>
              <td style="padding:9px 12px;">${escapeHtml(`${enquiry.address}, ${enquiry.district}, ${enquiry.state} - ${enquiry.pinCode}`)}</td>
            </tr>
          </table>
          <p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#64748b;">
            ${escapeHtml(company)} · ${escapeHtml(profile.district)}, ${escapeHtml(profile.state)}
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text: lines.join('\n'), html };
}

export async function sendCustomerEnquiryEmails(params: {
  enquiry: CustomerEnquiry;
  profile: CompanyProfile;
  emailConfig: EmailConfig;
  smtpOverride?: Partial<SmtpRuntimeConfig>;
}): Promise<EnquiryEmailStatus> {
  const { enquiry, profile, emailConfig, smtpOverride } = params;
  const baseCfg = getSmtpRuntimeConfig();
  const effectiveCfg: SmtpRuntimeConfig = { ...baseCfg, ...smtpOverride };
  const recipientGmail = sanitizeHeaderValue(
    emailConfig.businessGmail || process.env.BUSINESS_NOTIFICATION_EMAIL || effectiveCfg.user || ''
  );

  const hasAuthOrOverride = Boolean(
    (effectiveCfg.user && effectiveCfg.pass) || (smtpOverride && smtpOverride.host)
  );

  if (!hasAuthOrOverride) {
    return {
      businessEmailSent: false,
      customerEmailSent: false,
      recipientGmail,
      sentAt: null,
      error: 'SMTP credentials (SMTP_USER / SMTP_PASS) are not configured on the server.',
    };
  }

  const transporter = createSmtpTransport(smtpOverride);
  const senderDisplay = sanitizeHeaderValue(
    emailConfig.senderName || profile.brandName || 'VAJRA Tile Adhesive'
  );
  const senderAddress = sanitizeHeaderValue(
    effectiveCfg.user || recipientGmail || 'noreply@vajra-chemicals.local'
  );
  const fromHeader = `"${senderDisplay.replace(/"/g, '')}" <${senderAddress}>`;

  let businessEmailSent = false;
  let customerEmailSent = false;
  const errors: string[] = [];

  if (emailConfig.enableBusinessAlerts !== false) {
    if (!recipientGmail) {
      errors.push('Business Gmail recipient address is not configured.');
    } else {
      try {
        const msg = buildBusinessNotificationEmail(enquiry, profile);
        await transporter.sendMail({
          from: fromHeader,
          to: recipientGmail,
          replyTo: sanitizeHeaderValue(enquiry.customerEmail),
          subject: msg.subject,
          text: msg.text,
          html: msg.html,
        });
        businessEmailSent = true;
      } catch (err) {
        errors.push(`Business alert failed: ${(err as Error).message}`);
      }
    }
  }

  if (emailConfig.enableCustomerConfirmation !== false && enquiry.customerEmail) {
    try {
      const conf = buildCustomerConfirmationEmail(enquiry, profile);
      await transporter.sendMail({
        from: fromHeader,
        to: sanitizeHeaderValue(enquiry.customerEmail),
        ...(recipientGmail ? { replyTo: recipientGmail } : {}),
        subject: conf.subject,
        text: conf.text,
        html: conf.html,
      });
      customerEmailSent = true;
    } catch (err) {
      errors.push(`Customer confirmation failed: ${(err as Error).message}`);
    }
  }

  return {
    businessEmailSent,
    customerEmailSent,
    recipientGmail,
    sentAt: businessEmailSent || customerEmailSent ? new Date().toISOString() : null,
    ...(errors.length > 0 ? { error: errors.join(' | ') } : {}),
  };
}

export async function sendTestNotificationEmail(params: {
  toEmail: string;
  senderName: string;
  profile: CompanyProfile;
  smtpOverride?: Partial<SmtpRuntimeConfig>;
}): Promise<{ ok: true; messageId: string; recipient: string } | { ok: false; error: string }> {
  const { toEmail, senderName, profile, smtpOverride } = params;
  const baseCfg = getSmtpRuntimeConfig();
  const effectiveCfg: SmtpRuntimeConfig = { ...baseCfg, ...smtpOverride };
  const recipient = sanitizeHeaderValue(toEmail);

  if (!recipient) {
    return { ok: false, error: 'Recipient Gmail address is required for test delivery.' };
  }

  const hasAuthOrOverride = Boolean(
    (effectiveCfg.user && effectiveCfg.pass) || (smtpOverride && smtpOverride.host)
  );
  if (!hasAuthOrOverride) {
    return {
      ok: false,
      error: 'SMTP credentials (SMTP_USER and SMTP_PASS) must be configured in server environment secrets before sending email.',
    };
  }

  const transporter = createSmtpTransport(smtpOverride);
  try {
    await transporter.verify();
    const display = sanitizeHeaderValue(senderName || profile.brandName || 'VAJRA Tile Adhesive');
    const fromAddr = sanitizeHeaderValue(effectiveCfg.user || recipient);
    const info = await transporter.sendMail({
      from: `"${display.replace(/"/g, '')}" <${fromAddr}>`,
      to: recipient,
      subject: sanitizeHeaderValue(`${profile.brandName || 'VAJRA'} SMTP Email Test Successful`),
      text: `This test email confirms that Nodemailer SMTP delivery for ${profile.companyName || 'VAJRA'} is working and sending to ${recipient}.`,
      html: `<div style="font-family:Arial,sans-serif;padding:20px;border:1px solid #cbd5e1;border-radius:8px;max-width:520px;"><h2 style="color:#0E2A8C;margin-top:0;">VAJRA SMTP Delivery Verified</h2><p>This test email confirms that your Nodemailer SMTP configuration is active and delivering notifications to <strong>${escapeHtml(recipient)}</strong>.</p></div>`,
    });
    return { ok: true, messageId: info.messageId || 'sent', recipient };
  } catch (err) {
    return { ok: false, error: (err as Error).message || 'SMTP verification/send failed.' };
  }
}

export async function sendDealerEnquiryNotificationEmail(params: {
  enquiry: DealerEnquiry;
  profile: CompanyProfile;
  emailConfig: EmailConfig;
  smtpOverride?: Partial<SmtpRuntimeConfig>;
}): Promise<{ sent: boolean; error?: string }> {
  const { enquiry, profile, emailConfig, smtpOverride } = params;
  if (emailConfig.enableBusinessAlerts === false) {
    return { sent: false };
  }
  const baseCfg = getSmtpRuntimeConfig();
  const effectiveCfg: SmtpRuntimeConfig = { ...baseCfg, ...smtpOverride };
  const recipientGmail = sanitizeHeaderValue(
    emailConfig.businessGmail || process.env.BUSINESS_NOTIFICATION_EMAIL || effectiveCfg.user || ''
  );
  const hasAuth = Boolean((effectiveCfg.user && effectiveCfg.pass) || smtpOverride?.host);
  if (!hasAuth || !recipientGmail) {
    return { sent: false };
  }

  const brand = sanitizeHeaderValue(profile.brandName || 'VAJRA');
  const display = sanitizeHeaderValue(
    emailConfig.senderName || profile.brandName || 'VAJRA Tile Adhesive'
  );
  const fromAddr = sanitizeHeaderValue(effectiveCfg.user || recipientGmail);
  const transporter = createSmtpTransport(smtpOverride);

  try {
    await transporter.sendMail({
      from: `"${display.replace(/"/g, '')}" <${fromAddr}>`,
      to: recipientGmail,
      subject: sanitizeHeaderValue(
        `New ${brand} Dealer Application: ${enquiry.businessName} (${enquiry.district})`
      ),
      text: [
        `New Dealer & Distributor Enquiry (${brand})`,
        `Reference: ${enquiry.id}`,
        `Dealer Name: ${enquiry.dealerName}`,
        `Business Name: ${enquiry.businessName}`,
        `Mobile Number: ${enquiry.mobileNumber}`,
        `Address: ${enquiry.address}, ${enquiry.district}, ${enquiry.state} - ${enquiry.pinCode}`,
        `Message: ${enquiry.message || '(None)'}`,
      ].join('\n'),
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;padding:20px;border:1px solid #cbd5e1;border-radius:8px;">
        <h2 style="color:#0E2A8C;margin-top:0;">New Dealer Enquiry — ${escapeHtml(brand)}</h2>
        <p><strong>Reference:</strong> ${escapeHtml(enquiry.id)}</p>
        <p><strong>Dealer Name:</strong> ${escapeHtml(enquiry.dealerName)}</p>
        <p><strong>Business Name:</strong> ${escapeHtml(enquiry.businessName)}</p>
        <p><strong>Mobile:</strong> ${escapeHtml(enquiry.mobileNumber)}</p>
        <p><strong>Location:</strong> ${escapeHtml(`${enquiry.address}, ${enquiry.district}, ${enquiry.state} - ${enquiry.pinCode}`)}</p>
        <p><strong>Message:</strong> ${escapeHtml(enquiry.message || 'None provided')}</p>
      </div>`,
    });
    return { sent: true };
  } catch (err) {
    return { sent: false, error: (err as Error).message };
  }
}

export async function sendContactMessageNotificationEmail(params: {
  message: ContactMessage;
  profile: CompanyProfile;
  emailConfig: EmailConfig;
  smtpOverride?: Partial<SmtpRuntimeConfig>;
}): Promise<{ sent: boolean; error?: string }> {
  const { message, profile, emailConfig, smtpOverride } = params;
  if (emailConfig.enableBusinessAlerts === false) {
    return { sent: false };
  }
  const baseCfg = getSmtpRuntimeConfig();
  const effectiveCfg: SmtpRuntimeConfig = { ...baseCfg, ...smtpOverride };
  const recipientGmail = sanitizeHeaderValue(
    emailConfig.businessGmail || process.env.BUSINESS_NOTIFICATION_EMAIL || effectiveCfg.user || ''
  );
  const hasAuth = Boolean((effectiveCfg.user && effectiveCfg.pass) || smtpOverride?.host);
  if (!hasAuth || !recipientGmail) {
    return { sent: false };
  }

  const brand = sanitizeHeaderValue(profile.brandName || 'VAJRA');
  const display = sanitizeHeaderValue(
    emailConfig.senderName || profile.brandName || 'VAJRA Tile Adhesive'
  );
  const fromAddr = sanitizeHeaderValue(effectiveCfg.user || recipientGmail);
  const transporter = createSmtpTransport(smtpOverride);

  try {
    await transporter.sendMail({
      from: `"${display.replace(/"/g, '')}" <${fromAddr}>`,
      to: recipientGmail,
      subject: sanitizeHeaderValue(`New ${brand} Contact Message: ${message.subject}`),
      text: [
        `New Contact Message (${brand})`,
        `Reference: ${message.id}`,
        `Name: ${message.name}`,
        `Contact Info: ${message.contactInfo}`,
        `Subject: ${message.subject}`,
        `Message: ${message.message}`,
      ].join('\n'),
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;padding:20px;border:1px solid #cbd5e1;border-radius:8px;">
        <h2 style="color:#0E2A8C;margin-top:0;">New Contact Message — ${escapeHtml(brand)}</h2>
        <p><strong>Reference:</strong> ${escapeHtml(message.id)}</p>
        <p><strong>Name:</strong> ${escapeHtml(message.name)}</p>
        <p><strong>Contact:</strong> ${escapeHtml(message.contactInfo)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(message.subject)}</p>
        <p><strong>Message:</strong> ${escapeHtml(message.message)}</p>
      </div>`,
    });
    return { sent: true };
  } catch (err) {
    return { sent: false, error: (err as Error).message };
  }
}
