import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import {
  buildBusinessNotificationEmail,
  buildCustomerConfirmationEmail,
  escapeHtml,
  maskEmailAddress,
  sanitizeHeaderValue,
  sendContactMessageNotificationEmail,
  sendCustomerEnquiryEmails,
  sendDealerEnquiryNotificationEmail,
  sendTestNotificationEmail,
} from './mailer';
import { DEFAULT_PROFILE } from './seedData';
import type { ContactMessage, CustomerEnquiry, DealerEnquiry, EmailConfig } from '../src/types/vajra';

interface CapturedSmtpMessage {
  mailFrom: string;
  rcptTo: string[];
  rawData: string;
}

function startLocalSmtpCatcher(): Promise<{
  port: number;
  messages: CapturedSmtpMessage[];
  close: () => Promise<void>;
}> {
  const messages: CapturedSmtpMessage[] = [];
  const server = net.createServer((socket) => {
    let buffer = '';
    let inData = false;
    let current: CapturedSmtpMessage = { mailFrom: '', rcptTo: [], rawData: '' };

    socket.write('220 localhost ESMTP Test Catcher\r\n');

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      while (buffer.includes('\r\n')) {
        const idx = buffer.indexOf('\r\n');
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);

        if (inData) {
          if (line === '.') {
            inData = false;
            messages.push(current);
            current = { mailFrom: '', rcptTo: [], rawData: '' };
            socket.write('250 2.0.0 OK message accepted\r\n');
          } else {
            current.rawData += line + '\r\n';
          }
          continue;
        }

        const upper = line.toUpperCase();
        if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
          socket.write('250-localhost\r\n250 AUTH PLAIN LOGIN\r\n');
        } else if (upper.startsWith('AUTH PLAIN')) {
          socket.write('235 2.7.0 Authentication successful\r\n');
        } else if (upper.startsWith('MAIL FROM:')) {
          current.mailFrom = line.slice(10).trim();
          socket.write('250 2.1.0 OK\r\n');
        } else if (upper.startsWith('RCPT TO:')) {
          current.rcptTo.push(line.slice(8).trim());
          socket.write('250 2.1.5 OK\r\n');
        } else if (upper === 'DATA') {
          inData = true;
          socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (upper === 'QUIT') {
          socket.write('221 2.0.0 Bye\r\n');
          socket.end();
        } else {
          socket.write('250 OK\r\n');
        }
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({
        port,
        messages,
        close: () =>
          new Promise<void>((resClose) => {
            server.close(() => resClose());
          }),
      });
    });
  });
}

test('email sanitizer prevents HTML injection and CRLF header injection', () => {
  const dirty = '<script>alert(1)</script>\r\nBcc: attacker@evil.com';
  const safeHtml = escapeHtml(dirty);
  assert.equal(safeHtml.includes('<script>'), false);
  assert.equal(safeHtml.includes('&lt;script&gt;'), true);

  const safeHeader = sanitizeHeaderValue('Product\r\nBcc: evil@example.com');
  assert.equal(safeHeader.includes('\r'), false);
  assert.equal(safeHeader.includes('\n'), false);

  assert.equal(maskEmailAddress('owner.vajra@gmail.com'), 'o***a@gmail.com');
});

test('email templates include all 9 required customer enquiry fields', () => {
  const enquiry: CustomerEnquiry = {
    id: 'ce-test-101',
    customerName: 'Vikram Deshmukh',
    customerEmail: 'vikram.deshmukh@example.com',
    phoneNumber: '9822011223',
    whatsappNumber: '9822011223',
    productSelection: 'VAJRA Tile Adhesive',
    requiredQuantity: '120 Bags',
    address: 'Plot 44, MIDC Phase II',
    pinCode: '411019',
    district: 'Pune',
    state: 'Maharashtra',
    additionalMessage: 'Morning delivery preferred',
    status: 'New',
    createdAt: '2026-12-03T10:00:00.000Z',
  };

  const biz = buildBusinessNotificationEmail(enquiry, DEFAULT_PROFILE);
  for (const field of [
    'Vikram Deshmukh',
    'vikram.deshmukh@example.com',
    '9822011223',
    'VAJRA Tile Adhesive',
    '120 Bags',
    'Plot 44, MIDC Phase II',
    '411019',
    'Pune',
    'Maharashtra',
  ]) {
    assert.equal(biz.text.includes(field), true, `Missing ${field} in business text email`);
    assert.equal(biz.html.includes(field), true, `Missing ${field} in business HTML email`);
  }

  const cust = buildCustomerConfirmationEmail(enquiry, DEFAULT_PROFILE);
  assert.equal(cust.text.includes('ce-test-101'), true);
  assert.equal(cust.html.includes('VAJRA Tile Adhesive'), true);
});

test('Nodemailer delivers both business Gmail alert and customer confirmation via live SMTP', async () => {
  const catcher = await startLocalSmtpCatcher();
  try {
    const enquiry: CustomerEnquiry = {
      id: 'ce-smtp-live-1',
      customerName: 'Anita Sharma',
      customerEmail: 'anita.sharma@example.com',
      phoneNumber: '9876543210',
      whatsappNumber: '9876543210',
      productSelection: 'VAJRA Waterproofing',
      requiredQuantity: '25 Buckets',
      address: '14 Banjara Hills Road',
      pinCode: '500034',
      district: 'Hyderabad',
      state: 'Telangana',
      additionalMessage: 'Require urgent quotation',
      status: 'New',
      createdAt: '2026-12-03T10:15:00.000Z',
    };

    const emailConfig: EmailConfig = {
      businessGmail: 'vajra.business@gmail.com',
      senderName: 'VAJRA Tile Adhesive',
      enableBusinessAlerts: true,
      enableCustomerConfirmation: true,
      updatedAt: '2026-12-03T10:00:00.000Z',
    };

    const status = await sendCustomerEnquiryEmails({
      enquiry,
      profile: DEFAULT_PROFILE,
      emailConfig,
      smtpOverride: {
        host: '127.0.0.1',
        port: catcher.port,
        secure: false,
        user: 'smtp-sender@gmail.com',
        pass: 'app-password-token',
        tlsRejectUnauthorized: false,
      },
    });

    assert.equal(status.businessEmailSent, true);
    assert.equal(status.customerEmailSent, true);
    assert.equal(status.recipientGmail, 'vajra.business@gmail.com');
    assert.equal(catcher.messages.length, 2);

    const bizMsg = catcher.messages.find((m) =>
      m.rcptTo.some((r) => r.includes('vajra.business@gmail.com'))
    );
    const custMsg = catcher.messages.find((m) =>
      m.rcptTo.some((r) => r.includes('anita.sharma@example.com'))
    );
    assert.ok(bizMsg, 'Expected business Gmail notification packet');
    assert.ok(custMsg, 'Expected customer confirmation packet');

    const bizRaw = bizMsg.rawData.replace(/=\r\n/g, '');
    assert.equal(bizRaw.includes('Anita Sharma'), true);
    assert.equal(bizRaw.includes('500034'), true);
    assert.equal(bizRaw.includes('Hyderabad'), true);
    assert.equal(bizRaw.includes('Telangana'), true);

    const testResult = await sendTestNotificationEmail({
      toEmail: 'vajra.business@gmail.com',
      senderName: 'VAJRA Tile Adhesive',
      profile: DEFAULT_PROFILE,
      smtpOverride: {
        host: '127.0.0.1',
        port: catcher.port,
        secure: false,
        user: 'smtp-sender@gmail.com',
        pass: 'app-password-token',
        tlsRejectUnauthorized: false,
      },
    });
    assert.equal(testResult.ok, true);
    assert.equal(catcher.messages.length, 3);

    const dealerEnquiry: DealerEnquiry = {
      id: 'de-smtp-1',
      dealerName: 'Mohan Rao',
      businessName: 'Rao Hardware',
      mobileNumber: '9845012345',
      address: 'Main Road',
      pinCode: '571444',
      district: 'Chamarajanagar',
      state: 'Karnataka',
      message: 'Dealership enquiry',
      status: 'New',
      createdAt: '2026-12-03T10:20:00.000Z',
    };
    const dealerRes = await sendDealerEnquiryNotificationEmail({
      enquiry: dealerEnquiry,
      profile: DEFAULT_PROFILE,
      emailConfig,
      smtpOverride: {
        host: '127.0.0.1',
        port: catcher.port,
        secure: false,
        user: 'smtp-sender@gmail.com',
        pass: 'app-password-token',
        tlsRejectUnauthorized: false,
      },
    });
    assert.equal(dealerRes.sent, true);

    const contactMsg: ContactMessage = {
      id: 'cm-smtp-1',
      name: 'Kiran Patel',
      contactInfo: 'kiran@example.com',
      subject: 'Bulk Supply',
      message: 'Looking for 200 bags quote.',
      status: 'New',
      createdAt: '2026-12-03T10:25:00.000Z',
    };
    const contactRes = await sendContactMessageNotificationEmail({
      message: contactMsg,
      profile: DEFAULT_PROFILE,
      emailConfig,
      smtpOverride: {
        host: '127.0.0.1',
        port: catcher.port,
        secure: false,
        user: 'smtp-sender@gmail.com',
        pass: 'app-password-token',
        tlsRejectUnauthorized: false,
      },
    });
    assert.equal(contactRes.sent, true);
    assert.equal(catcher.messages.length, 5);
  } finally {
    await catcher.close();
  }
});
