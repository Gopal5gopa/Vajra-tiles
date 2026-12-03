import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  filterActiveProducts,
  getDraftCategoriesWithoutActiveProducts,
  isValidHttpOrLocalUrl,
  sanitizeCsvCell,
  validatePhone,
  validatePinCode,
} from './vajraRules';
import type { Product, ProductCategory } from '../types/vajra';

test('buildWhatsAppUrl formats 10-digit and 0-prefixed Indian numbers and returns null for invalid numbers', () => {
  assert.equal(buildWhatsAppUrl('', 'Hello'), null);
  assert.equal(buildWhatsAppUrl('12345', 'Hello'), null);
  const url = buildWhatsAppUrl('98765 43210', 'Enquiry for VAJRA');
  assert.equal(url, 'https://wa.me/919876543210?text=Enquiry%20for%20VAJRA');
  const zeroPrefixed = buildWhatsAppUrl('09019131541', 'Hi');
  assert.equal(zeroPrefixed, 'https://wa.me/919019131541?text=Hi');
});

test('sanitizeCsvCell neutralizes CSV spreadsheet formula prefixes and quotes', () => {
  assert.equal(sanitizeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(sanitizeCsvCell('+919019131541'), '"\'+919019131541"');
  assert.equal(sanitizeCsvCell('Normal Text'), '"Normal Text"');
});

test('PIN code and phone validators accept valid formats and reject invalid ones', () => {
  assert.equal(validatePinCode('560001'), true);
  assert.equal(validatePinCode('56001'), false);
  assert.equal(validatePinCode('56000A'), false);

  assert.equal(validatePhone('+91 98765-43210'), true);
  assert.equal(validatePhone('98765'), false);
});

test('filterActiveProducts excludes draft products and filters by category', () => {
  const products: Product[] = [
    {
      id: 'p1',
      categoryId: 'c1',
      categoryName: 'VAJRA Tile Adhesive',
      name: 'VAJRA Tile Adhesive',
      image: '/a.jpg',
      description: 'Desc',
      features: [],
      availableSizes: [],
      packagingInfo: '',
      usageInstructions: '',
      price: 'Price on Request',
      status: 'active',
      updatedAt: '',
    },
    {
      id: 'p2',
      categoryId: 'c2',
      categoryName: 'VAJRA Tile Wash',
      name: 'VAJRA Tile Wash',
      image: '/b.jpg',
      description: 'Desc',
      features: [],
      availableSizes: [],
      packagingInfo: '',
      usageInstructions: '',
      price: 'Price on Request',
      status: 'draft',
      updatedAt: '',
    },
  ];

  assert.equal(filterActiveProducts(products, 'All').length, 1);
  assert.equal(filterActiveProducts(products, 'VAJRA Tile Wash').length, 0);
  assert.equal(filterActiveProducts(products, 'VAJRA Tile Adhesive').length, 1);
});

test('getDraftCategoriesWithoutActiveProducts returns only unactivated categories', () => {
  const categories: ProductCategory[] = [
    { id: 'c1', name: 'VAJRA Tile Adhesive', slug: 'adhesive', description: '', order: 1 },
    { id: 'c2', name: 'VAJRA Tile Wash', slug: 'wash', description: '', order: 2 },
  ];
  const products: Product[] = [
    {
      id: 'p1',
      categoryId: 'c1',
      categoryName: 'VAJRA Tile Adhesive',
      name: 'VAJRA Tile Adhesive',
      image: '/a.jpg',
      description: '',
      features: [],
      availableSizes: [],
      packagingInfo: '',
      usageInstructions: '',
      price: 'Price on Request',
      status: 'active',
      updatedAt: '',
    },
  ];

  const drafts = getDraftCategoriesWithoutActiveProducts(categories, products);
  assert.equal(drafts.length, 1);
  assert.equal(drafts[0].name, 'VAJRA Tile Wash');
});

test('isValidHttpOrLocalUrl blocks javascript and protocol-relative URLs', () => {
  assert.equal(isValidHttpOrLocalUrl('/uploads/pic.jpg'), true);
  assert.equal(isValidHttpOrLocalUrl('https://maps.google.com/?q=1,2'), true);
  assert.equal(isValidHttpOrLocalUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpOrLocalUrl('//evil.example/x.jpg'), false);
});
