import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  Download,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RotateCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type {
  CompanyProfile,
  ContactMessage,
  CustomerEnquiry,
  DatabaseStatus,
  DealerEnquiry,
  EmailConfig,
  GalleryCategory,
  GalleryItem,
  Product,
  ProductCategory,
  SecurityStatus,
  SmtpRuntimeStatus,
  WebsiteContent,
} from '../types/vajra';
import { sanitizeCsvCell } from '../utils/vajraRules';
import { AdminLocationPicker } from './GoogleMapSection';
import { ResilientImage } from './ResilientImage';
import { VajraLogo } from './VajraLogo';

interface AdminDashboardData {
  dbMode: 'mongodb' | 'local';
  databaseStatus: DatabaseStatus;
  securityStatus: SecurityStatus;
  smtpStatus: SmtpRuntimeStatus;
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

type AdminTab =
  | 'overview'
  | 'profile'
  | 'products'
  | 'categories'
  | 'customer-enquiries'
  | 'email-settings'
  | 'dealer-enquiries'
  | 'gallery'
  | 'content';

interface AdminDashboardProps {
  token: string;
  onSignOut: (reason?: string) => void;
  onBackToSite: () => void;
  onDataUpdated: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  token,
  onSignOut,
  onBackToSite,
  onDataUpdated,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Editable states
  const [profileForm, setProfileForm] = useState<CompanyProfile | null>(null);
  const [emailConfigForm, setEmailConfigForm] = useState<EmailConfig | null>(null);
  const [testRecipient, setTestRecipient] = useState('');
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [contentForm, setContentForm] = useState<WebsiteContent | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Product Packaging' as GalleryCategory,
    imageUrl: '',
    caption: '',
  });
  const [uploading, setUploading] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const [customerSearch, setCustomerSearch] = useState('');
  const [customerStatusFilter, setCustomerStatusFilter] = useState<'All' | CustomerEnquiry['status']>('All');
  const [dealerSearch, setDealerSearch] = useState('');
  const [dealerStatusFilter, setDealerStatusFilter] = useState<'All' | DealerEnquiry['status']>('All');
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [activeGuideIdx, setActiveGuideIdx] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'product' | 'category' | 'gallery' | 'customer' | 'dealer' | 'contact';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = useCallback(
    async (authToken: string) => {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          onSignOut('Session expired. Please sign in again.');
          return;
        }
        const json = (await res.json()) as AdminDashboardData;
        setData(json);
        setProfileForm(json.profile);
        setEmailConfigForm(json.emailConfig);
        setTestRecipient((prev) => prev || json.emailConfig.businessGmail || '');
        setContentForm(json.content);
      } catch {
        setBanner({ type: 'err', text: 'Failed to load dashboard data.' });
      } finally {
        setLoading(false);
      }
    },
    [onSignOut]
  );

  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token, loadDashboard]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    if (newPasswordInput.trim().length < 8) {
      setBanner({ type: 'err', text: 'New password must be at least 8 characters.' });
      return;
    }
    setChangingPassword(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: json.error || 'Could not update administrator password.' });
        return;
      }
      setCurrentPasswordInput('');
      setNewPasswordInput('');
      setBanner({ type: 'ok', text: 'Administrator password updated cleanly (hashed with scrypt).' });
    } catch {
      setBanner({ type: 'err', text: 'Network error while updating password.' });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleImageUpload = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    if (!token) return;
    setUploading(true);
    setBanner(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: json.error || 'Image upload failed.' });
        return;
      }
      onSuccess(json.url);
      setBanner({ type: 'ok', text: 'Image uploaded successfully.' });
    } catch {
      setBanner({ type: 'err', text: 'Upload request failed.' });
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !profileForm) return;
    setBanner(null);
    const res = await fetch('/api/admin/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Company profile saved and published.' });
      await loadDashboard(token);
      onDataUpdated();
    } else {
      const err = await res.json();
      setBanner({ type: 'err', text: err.error || 'Failed to save profile.' });
    }
  };

  const saveEmailConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !emailConfigForm) return;
    setBanner(null);
    const res = await fetch('/api/admin/email-config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(emailConfigForm),
    });
    const json = await res.json();
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Business Gmail notification settings saved.' });
      setTestRecipient(json.emailConfig?.businessGmail || testRecipient);
      await loadDashboard(token);
    } else {
      setBanner({ type: 'err', text: json.error || 'Failed to save email settings.' });
    }
  };

  const runEmailDeliveryTest = async () => {
    if (!token) return;
    setSendingTestEmail(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/email-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ toEmail: testRecipient.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: json.error || 'Test email delivery failed.' });
        return;
      }
      setBanner({
        type: 'ok',
        text: `Test email sent to ${json.recipient} (Message ID: ${json.messageId}).`,
      });
    } catch {
      setBanner({ type: 'err', text: 'Network error while testing email delivery.' });
    } finally {
      setSendingTestEmail(false);
    }
  };

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !contentForm) return;
    setBanner(null);
    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(contentForm),
    });
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Website content updated.' });
      await loadDashboard(token);
      onDataUpdated();
    } else {
      const err = await res.json();
      setBanner({ type: 'err', text: err.error || 'Failed to save content.' });
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingProduct) return;
    setBanner(null);
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(editingProduct),
    });
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Product saved.' });
      setEditingProduct(null);
      await loadDashboard(token);
      onDataUpdated();
    } else {
      const err = await res.json();
      setBanner({ type: 'err', text: err.error || 'Failed to save product.' });
    }
  };

  const toggleProductStatus = async (product: Product) => {
    if (!token) return;
    const nextStatus = product.status === 'active' ? 'draft' : 'active';
    const res = await fetch(`/api/admin/products/${product.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setBanner({
        type: 'ok',
        text: `${product.name} is now ${nextStatus === 'active' ? 'Active on website' : 'Draft'}.`,
      });
      await loadDashboard(token);
      onDataUpdated();
    }
  };

  const removeProduct = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Product deleted.' });
      await loadDashboard(token);
      onDataUpdated();
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newCategoryName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: newCategoryName, description: newCategoryDesc }),
    });
    if (res.ok) {
      setNewCategoryName('');
      setNewCategoryDesc('');
      setBanner({ type: 'ok', text: 'Category added.' });
      await loadDashboard(token);
      onDataUpdated();
    }
  };

  const removeCategory = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Category deleted.' });
      await loadDashboard(token);
      onDataUpdated();
    }
  };

  const addGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const payload = editingGalleryId ? { ...newGallery, id: editingGalleryId } : newGallery;
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const wasEditing = Boolean(editingGalleryId);
      setEditingGalleryId(null);
      setNewGallery({ title: '', category: 'Product Packaging', imageUrl: '', caption: '' });
      setBanner({ type: 'ok', text: wasEditing ? 'Gallery item updated.' : 'Gallery image added.' });
      await loadDashboard(token);
      onDataUpdated();
    } else {
      const err = await res.json();
      setBanner({ type: 'err', text: err.error || 'Could not save gallery item.' });
    }
  };

  const removeGalleryItem = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      if (editingGalleryId === id) {
        setEditingGalleryId(null);
        setNewGallery({ title: '', category: 'Product Packaging', imageUrl: '', caption: '' });
      }
      setBanner({ type: 'ok', text: 'Gallery item removed.' });
      await loadDashboard(token);
      onDataUpdated();
    }
  };

  const updateEnquiryStatus = async (
    kind: 'customer' | 'dealer' | 'contact',
    id: string,
    status: string
  ) => {
    if (!token) return;
    const res = await fetch(`/api/admin/enquiries/${kind}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setBanner({ type: 'ok', text: 'Enquiry status updated.' });
      await loadDashboard(token);
    }
  };

  const resendCustomerEmail = async (id: string) => {
    if (!token) return;
    setResendingId(id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/enquiries/customer/${id}/resend-email`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: json.error || 'Unable to resend notification email.' });
        return;
      }
      const status = json.emailNotification;
      setBanner({
        type: status?.businessEmailSent || status?.customerEmailSent ? 'ok' : 'err',
        text:
          status?.businessEmailSent || status?.customerEmailSent
            ? 'Email notification re-dispatched successfully.'
            : status?.error || 'SMTP credentials are pending on server.',
      });
      await loadDashboard(token);
    } catch {
      setBanner({ type: 'err', text: 'Network error while resending email.' });
    } finally {
      setResendingId(null);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmDelete || !token) return;
    setDeleting(true);
    try {
      if (confirmDelete.kind === 'product') {
        await removeProduct(confirmDelete.id);
      } else if (confirmDelete.kind === 'category') {
        await removeCategory(confirmDelete.id);
      } else if (confirmDelete.kind === 'gallery') {
        await removeGalleryItem(confirmDelete.id);
      } else {
        const res = await fetch(`/api/admin/enquiries/${confirmDelete.kind}/${confirmDelete.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setBanner({ type: 'ok', text: `${confirmDelete.label} deleted.` });
          await loadDashboard(token);
        } else {
          setBanner({ type: 'err', text: `Failed to delete ${confirmDelete.label}.` });
        }
      }
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const downloadCsv = (filename: string, headers: string[], rows: unknown[][]) => {
    const lines = [
      headers.map((h) => sanitizeCsvCell(h)).join(','),
      ...rows.map((r) => r.map((cell) => sanitizeCsvCell(cell)).join(',')),
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', label: 'Company Profile', icon: <Building2 className="h-4 w-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="h-4 w-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'customer-enquiries', label: 'Customer Enquiries', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'email-settings', label: 'Email Settings', icon: <Mail className="h-4 w-4" /> },
    { id: 'dealer-enquiries', label: 'Dealer & Contact', icon: <Users className="h-4 w-4" /> },
    { id: 'gallery', label: 'Gallery Manager', icon: <ImageIcon className="h-4 w-4" /> },
    { id: 'content', label: 'Website Content', icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <VajraLogo size="sm" />
            <span className="text-xs font-medium text-slate-500">
              Admin Portal · {data?.databaseStatus?.mode === 'mongodb' ? 'MongoDB Connected' : 'Local Persistent Store'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Public Site
            </button>
            <button
              type="button"
              onClick={() => onSignOut()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white p-4 lg:min-h-[calc(100vh-4rem)] lg:w-64 lg:border-b-0 lg:border-r">
          <nav aria-label="Admin sections" className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'bg-[#0E2A8C] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-8">
          {banner && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-xs font-semibold ${
                banner.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {banner.text}
              </span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="text-xs underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading && !data ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
              Loading administrator data...
            </div>
          ) : data ? (
            <>
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-slate-900">
                      VAJRA Administration Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                      Manage active and draft products, update company profile fields, and review customer and dealer enquiries.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="text-xs font-medium text-slate-500">Active Products</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-[#0E2A8C] tabular-nums">
                        {data.products.filter((p) => p.status === 'active').length} / {data.products.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="text-xs font-medium text-slate-500">Customer Enquiries</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                        {data.customerEnquiries.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="text-xs font-medium text-slate-500">Dealer Applications</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                        {data.dealerEnquiries.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="text-xs font-medium text-slate-500">Gallery Assets</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                        {data.gallery.length}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-[#0E2A8C]">
                          <Database className="h-5 w-5" aria-hidden="true" />
                          <h2 className="font-display text-lg font-bold text-slate-900">
                            MongoDB Database Connection
                          </h2>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold ${
                            data.databaseStatus.mode === 'mongodb'
                              ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {data.databaseStatus.mode === 'mongodb'
                            ? 'MongoDB Connected'
                            : 'MONGODB_URI Pending'}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                        <p>
                          <strong className="text-slate-900">Connection Secret:</strong>{' '}
                          {data.databaseStatus.uriConfigured ? 'MONGODB_URI configured on server' : 'Not configured in Secrets yet'}
                        </p>
                        <p>
                          <strong className="text-slate-900">Target Database:</strong>{' '}
                          <span className="font-mono text-slate-800">{data.databaseStatus.dbName}</span>
                        </p>
                        {data.databaseStatus.error && (
                          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
                            <strong>Connection Note:</strong> {data.databaseStatus.error}
                          </p>
                        )}
                        {!data.databaseStatus.uriConfigured && (
                          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                            <p className="font-semibold text-slate-900">Connect MongoDB Atlas:</p>
                            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                              <li>Create a free M0 cluster in MongoDB Atlas and add a database user.</li>
                              <li>Allow network access (<code className="font-mono">0.0.0.0/0</code> for Cloud Run) and copy the connection string.</li>
                              <li>Set <code className="font-mono">MONGODB_URI</code> in Server Secrets and restart the app.</li>
                            </ol>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-[#0E2A8C]">
                          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                          <h2 className="font-display text-lg font-bold text-slate-900">
                            Admin Access &amp; Session Security
                          </h2>
                        </div>
                        <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Private Access Only
                        </span>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                        <p>
                          <strong className="text-slate-900">Owner Password Source:</strong>{' '}
                          {data.securityStatus.adminPasswordEnvConfigured
                            ? 'ADMIN_PASSWORD Environment Secret'
                            : 'Encrypted Server Scrypt Hash'}
                        </p>
                        <p>
                          <strong className="text-slate-900">Session Signing Key:</strong>{' '}
                          {data.securityStatus.sessionSecretEnvConfigured
                            ? 'SESSION_SECRET Environment Secret'
                            : 'Auto-Generated Per-Server Key (set SESSION_SECRET for persistent tokens)'}
                        </p>
                        <p>
                          <strong className="text-slate-900">Public Registration:</strong> Disabled (owner-only login at <code className="font-mono">/admin/login</code>)
                        </p>
                      </div>

                      {!data.securityStatus.adminPasswordEnvConfigured && (
                        <form onSubmit={handleChangePassword} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            <Lock className="h-3.5 w-3.5 text-[#0E2A8C]" aria-hidden="true" />
                            Rotate Owner Administrator Password
                          </p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="password"
                              aria-label="Current Administrator Password"
                              required
                              value={currentPasswordInput}
                              onChange={(e) => setCurrentPasswordInput(e.target.value)}
                              placeholder="Current password"
                              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                            />
                            <input
                              type="password"
                              aria-label="New Administrator Password"
                              required
                              minLength={8}
                              value={newPasswordInput}
                              onChange={(e) => setNewPasswordInput(e.target.value)}
                              placeholder="New password (8+ chars)"
                              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={changingPassword}
                            className="rounded-lg bg-[#0E2A8C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1338BE] disabled:opacity-60"
                          >
                            {changingPassword ? 'Updating...' : 'Update Password'}
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'profile' && profileForm && (
                <form onSubmit={saveProfile} className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Edit Company Profile &amp; Contact Information
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    All updates reflect immediately on the public Company Profile, Header WhatsApp button, Contact Us, and Footer.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(
                      [
                        ['companyName', 'Company Name'],
                        ['brandName', 'Brand Name'],
                        ['ownerName', 'Owner Name'],
                        ['fullAddress', 'Full Address'],
                        ['villageTown', 'Village / Town'],
                        ['pinCode', 'PIN Code'],
                        ['district', 'District'],
                        ['state', 'State'],
                        ['country', 'Country'],
                        ['contactNumber', 'Contact Phone Number'],
                        ['whatsappNumber', 'WhatsApp Number'],
                        ['emailAddress', 'Email Address'],
                        ['mapsLabel', 'Google Maps Location Label'],
                        ['mapsUrl', 'Google Maps Direct URL (Optional)'],
                      ] as Array<[keyof CompanyProfile, string]>
                    ).map(([field, label]) => (
                      <div key={field}>
                        <label htmlFor={`prof-${field}`} className="block text-xs font-semibold text-slate-700">
                          {label}
                        </label>
                        <input
                          id={`prof-${field}`}
                          type="text"
                          value={String(profileForm[field] ?? '')}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, [field]: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                        />
                      </div>
                    ))}

                    <div>
                      <label htmlFor="prof-lat" className="block text-xs font-semibold text-slate-700">
                        Google Maps Latitude
                      </label>
                      <input
                        id="prof-lat"
                        type="number"
                        step="any"
                        value={Number.isFinite(profileForm.mapsLat) ? profileForm.mapsLat : ''}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (Number.isFinite(parsed)) {
                            setProfileForm({ ...profileForm, mapsLat: parsed });
                          }
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="prof-lng" className="block text-xs font-semibold text-slate-700">
                        Google Maps Longitude
                      </label>
                      <input
                        id="prof-lng"
                        type="number"
                        step="any"
                        value={Number.isFinite(profileForm.mapsLng) ? profileForm.mapsLng : ''}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (Number.isFinite(parsed)) {
                            setProfileForm({ ...profileForm, mapsLng: parsed });
                          }
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <AdminLocationPicker
                      lat={profileForm.mapsLat}
                      lng={profileForm.mapsLng}
                      label={profileForm.mapsLabel}
                      onChangeCoordinates={(nextLat, nextLng) =>
                        setProfileForm((prev) =>
                          prev
                            ? {
                                ...prev,
                                mapsLat: nextLat,
                                mapsLng: nextLng,
                                mapsUrl: `https://www.google.com/maps/search/?api=1&query=${nextLat},${nextLng}`,
                              }
                            : prev
                        )
                      }
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-6 rounded-lg bg-[#0E2A8C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1338BE]"
                  >
                    Save Company Profile
                  </button>
                </form>
              )}

              {tab === 'products' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        Products &amp; Draft Activation
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        Draft products remain hidden from the public catalog until you click Activate.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          id: '',
                          categoryId: data.categories[0]?.id || 'cat-tile-adhesive',
                          categoryName: data.categories[0]?.name || 'VAJRA Tile Adhesive',
                          name: '',
                          image: '/src/assets/images/vajra_tile_adhesive_1796290764570.jpg',
                          description: '',
                          features: [],
                          availableSizes: ['20 kg'],
                          packagingInfo: '',
                          usageInstructions: '',
                          price: 'Price on Request',
                          status: 'draft',
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0E2A8C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1338BE]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add New Product
                    </button>
                  </div>

                  {editingProduct && (
                    <form onSubmit={saveProduct} className="rounded-xl border border-slate-200 bg-white p-6">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {editingProduct.id ? `Edit ${editingProduct.name}` : 'Create New Product'}
                      </h3>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700">
                            Product Name *
                          </label>
                          <input
                            id="prod-name"
                            type="text"
                            required
                            value={editingProduct.name}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, name: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label htmlFor="prod-cat" className="block text-xs font-semibold text-slate-700">
                            Category *
                          </label>
                          <select
                            id="prod-cat"
                            value={editingProduct.categoryName}
                            onChange={(e) => {
                              const cat = data.categories.find((c) => c.name === e.target.value);
                              setEditingProduct({
                                ...editingProduct,
                                categoryName: e.target.value,
                                categoryId: cat?.id || 'cat-custom',
                              });
                            }}
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          >
                            {data.categories.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700">
                            Product Price Display
                          </label>
                          <input
                            id="prod-price"
                            type="text"
                            value={editingProduct.price}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, price: e.target.value })
                            }
                            placeholder="e.g. Price on Request or ₹420 / 20kg"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label htmlFor="prod-status" className="block text-xs font-semibold text-slate-700">
                            Publish Status
                          </label>
                          <select
                            id="prod-status"
                            value={editingProduct.status}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                status: e.target.value === 'active' ? 'active' : 'draft',
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          >
                            <option value="draft">Draft (Hidden from public catalog)</option>
                            <option value="active">Active (Published on website)</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="prod-img" className="block text-xs font-semibold text-slate-700">
                            Product Image URL or Upload New Image
                          </label>
                          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
                            <input
                              id="prod-img"
                              type="text"
                              value={editingProduct.image}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, image: e.target.value })
                              }
                              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                              {uploading ? 'Uploading...' : 'Upload File'}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleImageUpload(f, (url) =>
                                      setEditingProduct((prev) => (prev ? { ...prev, image: url } : prev))
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-700">
                            Description
                          </label>
                          <textarea
                            id="prod-desc"
                            rows={2}
                            value={editingProduct.description}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, description: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label htmlFor="prod-sizes" className="block text-xs font-semibold text-slate-700">
                            Available Sizes (comma separated)
                          </label>
                          <input
                            id="prod-sizes"
                            type="text"
                            value={editingProduct.availableSizes.join(', ')}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                availableSizes: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label htmlFor="prod-pack" className="block text-xs font-semibold text-slate-700">
                            Packaging Information
                          </label>
                          <input
                            id="prod-pack"
                            type="text"
                            value={editingProduct.packagingInfo}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, packagingInfo: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="prod-features" className="block text-xs font-semibold text-slate-700">
                            Features (one per line)
                          </label>
                          <textarea
                            id="prod-features"
                            rows={3}
                            value={editingProduct.features.join('\n')}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="prod-usage" className="block text-xs font-semibold text-slate-700">
                            Usage Instructions
                          </label>
                          <textarea
                            id="prod-usage"
                            rows={2}
                            value={editingProduct.usageInstructions}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                usageInstructions: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex items-center gap-3">
                        <button
                          type="submit"
                          className="rounded-lg bg-[#0E2A8C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1338BE]"
                        >
                          Save Product
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="rounded-lg border border-slate-300 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[640px] text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="px-4 py-3">Product</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {data.products.map((product) => (
                            <tr key={product.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="h-11 w-14 overflow-hidden rounded border border-slate-200 bg-slate-50 shrink-0">
                                    <ResilientImage src={product.image} alt={product.name} />
                                  </div>
                                  <span className="font-semibold text-slate-900">{product.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600">{product.categoryName}</td>
                              <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                                {product.price}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`text-xs font-semibold ${
                                    product.status === 'active'
                                      ? 'text-emerald-700'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  {product.status === 'active' ? 'Active' : 'Draft'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleProductStatus(product)}
                                    className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                                      product.status === 'active'
                                        ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                        : 'bg-[#0E2A8C] text-white hover:bg-[#1338BE]'
                                    }`}
                                  >
                                    {product.status === 'active' ? 'Set Draft' : 'Activate'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingProduct(product)}
                                    className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDelete({
                                        kind: 'product',
                                        id: product.id,
                                        label: product.name,
                                      })
                                    }
                                    aria-label={`Delete ${product.name}`}
                                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'categories' && (
                <div className="space-y-6">
                  <form onSubmit={addCategory} className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Manage Product Categories
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cat-name" className="block text-xs font-semibold text-slate-700">
                          Category Name *
                        </label>
                        <input
                          id="cat-name"
                          type="text"
                          required
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="e.g. VAJRA Epoxy Grout"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="cat-desc" className="block text-xs font-semibold text-slate-700">
                          Short Description
                        </label>
                        <input
                          id="cat-desc"
                          type="text"
                          value={newCategoryDesc}
                          onChange={(e) => setNewCategoryDesc(e.target.value)}
                          placeholder="Category summary"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="mt-4 rounded-lg bg-[#0E2A8C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1338BE]"
                    >
                      Add Category
                    </button>
                  </form>

                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[540px] text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Description</th>
                            <th className="px-4 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {data.categories.map((cat) => (
                            <tr key={cat.id}>
                              <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">{cat.name}</td>
                              <td className="px-4 py-3 text-xs text-slate-600">{cat.description}</td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      kind: 'category',
                                      id: cat.id,
                                      label: cat.name,
                                    })
                                  }
                                  aria-label={`Delete category ${cat.name}`}
                                  className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'customer-enquiries' && (() => {
                const q = customerSearch.trim().toLowerCase();
                const filteredCustomers = data.customerEnquiries.filter((enq) => {
                  const matchesStatus =
                    customerStatusFilter === 'All' || enq.status === customerStatusFilter;
                  const matchesQuery =
                    !q ||
                    [
                      enq.customerName,
                      enq.customerEmail,
                      enq.phoneNumber,
                      enq.productSelection,
                      enq.district,
                      enq.state,
                      enq.pinCode,
                    ]
                      .join(' ')
                      .toLowerCase()
                      .includes(q);
                  return matchesStatus && matchesQuery;
                });

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        Customer Enquiries ({filteredCustomers.length}
                        {filteredCustomers.length !== data.customerEnquiries.length
                          ? ` of ${data.customerEnquiries.length}`
                          : ''}
                        )
                      </h2>
                      <button
                        type="button"
                        disabled={filteredCustomers.length === 0}
                        onClick={() =>
                          downloadCsv(
                            `vajra-customer-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
                            [
                              'ID',
                              'Created At',
                              'Status',
                              'Customer Name',
                              'Email',
                              'Mobile',
                              'WhatsApp',
                              'Product',
                              'Quantity',
                              'Address',
                              'PIN Code',
                              'District',
                              'State',
                              'Message',
                            ],
                            filteredCustomers.map((e) => [
                              e.id,
                              e.createdAt,
                              e.status,
                              e.customerName,
                              e.customerEmail,
                              e.phoneNumber,
                              e.whatsappNumber,
                              e.productSelection,
                              e.requiredQuantity,
                              e.address,
                              e.pinCode,
                              e.district,
                              e.state,
                              e.additionalMessage,
                            ])
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Export CSV
                      </button>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="search"
                          aria-label="Search customer enquiries"
                          value={customerSearch}
                          onChange={(e) => setCustomerSearch(e.target.value)}
                          placeholder="Search by name, phone, product, district, or PIN..."
                          className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                        />
                      </div>
                      <select
                        aria-label="Filter customer enquiries by status"
                        value={customerStatusFilter}
                        onChange={(e) =>
                          setCustomerStatusFilter(e.target.value as 'All' | CustomerEnquiry['status'])
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                      >
                        <option value="All">All Statuses</option>
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    {filteredCustomers.length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                        {data.customerEnquiries.length === 0
                          ? 'No customer enquiries submitted yet.'
                          : 'No customer enquiries match your current search or filter.'}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredCustomers.map((enq) => (
                          <div key={enq.id} className="rounded-xl border border-slate-200 bg-white p-5">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div>
                                <h3 className="font-display text-base font-bold text-slate-900">
                                  {enq.customerName}
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {enq.productSelection} · Qty: {enq.requiredQuantity} · {new Date(enq.createdAt).toLocaleString()}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={resendingId === enq.id}
                                  onClick={() => resendCustomerEmail(enq.id)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                  <RotateCw
                                    className={`h-3.5 w-3.5 ${resendingId === enq.id ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                  />
                                  Resend Email
                                </button>
                                <select
                                  aria-label={`Status for ${enq.customerName}`}
                                  value={enq.status}
                                  onChange={(e) =>
                                    updateEnquiryStatus('customer', enq.id, e.target.value)
                                  }
                                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                >
                                  <option value="New">New</option>
                                  <option value="Contacted">Contacted</option>
                                  <option value="Quoted">Quoted</option>
                                  <option value="Closed">Closed</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      kind: 'customer',
                                      id: enq.id,
                                      label: `enquiry from ${enq.customerName}`,
                                    })
                                  }
                                  aria-label={`Delete enquiry from ${enq.customerName}`}
                                  className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
                              <p>
                                <strong>Email:</strong>{' '}
                                <span className="break-words">{enq.customerEmail || 'Not provided'}</span>
                              </p>
                              <p>
                                <strong>Mobile:</strong> <span className="font-mono">{enq.phoneNumber}</span>
                              </p>
                              <p>
                                <strong>WhatsApp:</strong> <span className="font-mono">{enq.whatsappNumber}</span>
                              </p>
                              <p>
                                <strong>Location:</strong> {enq.address}, {enq.district}, {enq.state} — {enq.pinCode}
                              </p>
                            </div>
                            {enq.additionalMessage && (
                              <p className="mt-2 text-xs text-slate-600">
                                <strong>Message:</strong> {enq.additionalMessage}
                              </p>
                            )}
                            {enq.emailNotification && (
                              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-2.5 text-xs">
                                <span
                                  className={`font-semibold ${
                                    enq.emailNotification.businessEmailSent
                                      ? 'text-emerald-700'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  Business Gmail: {enq.emailNotification.businessEmailSent ? 'Sent' : 'Not Sent'}
                                </span>
                                <span className="text-slate-300">|</span>
                                <span
                                  className={`font-semibold ${
                                    enq.emailNotification.customerEmailSent
                                      ? 'text-emerald-700'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  Customer Confirmation: {enq.emailNotification.customerEmailSent ? 'Sent' : 'Not Sent'}
                                </span>
                                {enq.emailNotification.error && (
                                  <span className="text-slate-500">({enq.emailNotification.error})</span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {tab === 'email-settings' && emailConfigForm && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="max-w-2xl">
                        <h2 className="font-display text-xl font-bold text-slate-900">
                          SMTP Server Environment Status
                        </h2>
                        <p className="mt-1 text-xs text-slate-600">
                          Gmail SMTP credentials (<code className="font-mono text-slate-800">SMTP_USER</code> and <code className="font-mono text-slate-800">SMTP_PASS</code> App Password) are stored strictly in server environment secrets and are never exposed in browser code.
                        </p>
                      </div>
                      <span
                        className={`shrink-0 self-start rounded-md px-3 py-1 text-xs font-semibold ${
                          data.smtpStatus.configured
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {data.smtpStatus.configured ? 'SMTP Secrets Active' : 'SMTP Secrets Pending'}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
                      <div>
                        <p className="text-slate-500">SMTP Host</p>
                        <p className="mt-1 font-mono font-semibold text-slate-900">{data.smtpStatus.host}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">SMTP Port &amp; TLS</p>
                        <p className="mt-1 font-mono font-semibold text-slate-900">
                          {data.smtpStatus.port} ({data.smtpStatus.secure ? 'SSL/TLS' : 'STARTTLS'})
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Authenticated Account</p>
                        <p className="mt-1 font-mono font-semibold text-slate-900">
                          {data.smtpStatus.userMasked || 'Set SMTP_USER & SMTP_PASS in Secrets'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={saveEmailConfig} className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Automatic Email Notification Settings
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Set or change the business Gmail inbox where complete customer enquiry notifications are automatically delivered.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="email-biz-gmail" className="block text-xs font-semibold text-slate-700">
                          Business Gmail Inbox Address *
                        </label>
                        <input
                          id="email-biz-gmail"
                          type="email"
                          required={emailConfigForm.enableBusinessAlerts}
                          value={emailConfigForm.businessGmail}
                          onChange={(e) =>
                            setEmailConfigForm({ ...emailConfigForm, businessGmail: e.target.value })
                          }
                          placeholder="yourbusiness@gmail.com"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="email-sender-name" className="block text-xs font-semibold text-slate-700">
                          Email Sender Display Name
                        </label>
                        <input
                          id="email-sender-name"
                          type="text"
                          value={emailConfigForm.senderName}
                          onChange={(e) =>
                            setEmailConfigForm({ ...emailConfigForm, senderName: e.target.value })
                          }
                          placeholder="VAJRA Tile Adhesive"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800">
                        <input
                          type="checkbox"
                          checked={emailConfigForm.enableBusinessAlerts}
                          onChange={(e) =>
                            setEmailConfigForm({
                              ...emailConfigForm,
                              enableBusinessAlerts: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-[#0E2A8C]"
                        />
                        Send complete customer enquiry details to business Gmail automatically
                      </label>

                      <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800">
                        <input
                          type="checkbox"
                          checked={emailConfigForm.enableCustomerConfirmation}
                          onChange={(e) =>
                            setEmailConfigForm({
                              ...emailConfigForm,
                              enableCustomerConfirmation: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-[#0E2A8C]"
                        />
                        Send automatic confirmation email to customer inbox
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="mt-6 rounded-lg bg-[#0E2A8C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1338BE]"
                    >
                      Save Email Configuration
                    </button>
                  </form>

                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Test Email Delivery
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Verify live Nodemailer SMTP authentication and send a test message before accepting customer enquiries.
                    </p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <input
                        type="email"
                        aria-label="Test recipient email address"
                        value={testRecipient}
                        onChange={(e) => setTestRecipient(e.target.value)}
                        placeholder="recipient@gmail.com"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={sendingTestEmail}
                        onClick={runEmailDeliveryTest}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-5 py-2 text-xs font-bold text-slate-950 hover:bg-yellow-300 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        {sendingTestEmail ? 'Sending Test Email...' : 'Send Test Email'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'dealer-enquiries' && (() => {
                const dq = dealerSearch.trim().toLowerCase();
                const filteredDealers = data.dealerEnquiries.filter((de) => {
                  const matchesStatus =
                    dealerStatusFilter === 'All' || de.status === dealerStatusFilter;
                  const matchesQuery =
                    !dq ||
                    [de.dealerName, de.businessName, de.mobileNumber, de.district, de.state, de.pinCode]
                      .join(' ')
                      .toLowerCase()
                      .includes(dq);
                  return matchesStatus && matchesQuery;
                });

                return (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-xl font-bold text-slate-900">
                          Dealer &amp; Distributor Enquiries ({filteredDealers.length}
                          {filteredDealers.length !== data.dealerEnquiries.length
                            ? ` of ${data.dealerEnquiries.length}`
                            : ''}
                          )
                        </h2>
                        <button
                          type="button"
                          disabled={filteredDealers.length === 0}
                          onClick={() =>
                            downloadCsv(
                              `vajra-dealer-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
                              [
                                'ID',
                                'Created At',
                                'Status',
                                'Business Name',
                                'Dealer Name',
                                'Mobile',
                                'Address',
                                'PIN Code',
                                'District',
                                'State',
                                'Message',
                              ],
                              filteredDealers.map((d) => [
                                d.id,
                                d.createdAt,
                                d.status,
                                d.businessName,
                                d.dealerName,
                                d.mobileNumber,
                                d.address,
                                d.pinCode,
                                d.district,
                                d.state,
                                d.message,
                              ])
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Export CSV
                        </button>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="search"
                            aria-label="Search dealer applications"
                            value={dealerSearch}
                            onChange={(e) => setDealerSearch(e.target.value)}
                            placeholder="Search by dealer, business name, mobile, district, or PIN..."
                            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-[#0E2A8C] focus:outline-none"
                          />
                        </div>
                        <select
                          aria-label="Filter dealer applications by status"
                          value={dealerStatusFilter}
                          onChange={(e) =>
                            setDealerStatusFilter(e.target.value as 'All' | DealerEnquiry['status'])
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                        >
                          <option value="All">All Statuses</option>
                          <option value="New">New</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Approved">Approved</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>

                      {filteredDealers.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                          {data.dealerEnquiries.length === 0
                            ? 'No dealer registrations submitted yet.'
                            : 'No dealer registrations match your filter.'}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {filteredDealers.map((de) => (
                            <div key={de.id} className="rounded-xl border border-slate-200 bg-white p-5">
                              <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                  <h3 className="font-display text-base font-bold text-slate-900">
                                    {de.businessName} — {de.dealerName}
                                  </h3>
                                  <p className="mt-0.5 text-xs text-slate-500">
                                    Mobile: <span className="font-mono">{de.mobileNumber}</span> · {de.address}, {de.district}, {de.state} ({de.pinCode})
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <select
                                    aria-label={`Status for ${de.businessName}`}
                                    value={de.status}
                                    onChange={(e) =>
                                      updateEnquiryStatus('dealer', de.id, e.target.value)
                                    }
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                  >
                                    <option value="New">New</option>
                                    <option value="Under Review">Under Review</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Archived">Archived</option>
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDelete({
                                        kind: 'dealer',
                                        id: de.id,
                                        label: `dealer application (${de.businessName})`,
                                      })
                                    }
                                    aria-label={`Delete dealer application ${de.businessName}`}
                                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                              {de.message && (
                                <p className="mt-2 text-xs text-slate-600">
                                  <strong>Message:</strong> {de.message}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        Contact Us Messages ({data.contactMessages.length})
                      </h2>
                      {data.contactMessages.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                          No general contact messages yet.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {data.contactMessages.map((msg) => (
                            <div key={msg.id} className="rounded-xl border border-slate-200 bg-white p-5">
                              <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                  <h3 className="font-display text-base font-bold text-slate-900">
                                    {msg.subject} — {msg.name}
                                  </h3>
                                  <p className="mt-0.5 text-xs text-slate-500">{msg.contactInfo}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <select
                                    aria-label={`Status for ${msg.name}`}
                                    value={msg.status}
                                    onChange={(e) =>
                                      updateEnquiryStatus('contact', msg.id, e.target.value)
                                    }
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                  >
                                    <option value="New">New</option>
                                    <option value="Replied">Replied</option>
                                    <option value="Archived">Archived</option>
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDelete({
                                        kind: 'contact',
                                        id: msg.id,
                                        label: `contact message from ${msg.name}`,
                                      })
                                    }
                                    aria-label={`Delete contact message from ${msg.name}`}
                                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                              <p className="mt-2 text-xs text-slate-700">{msg.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {tab === 'gallery' && (
                <div className="space-y-6">
                  <form onSubmit={addGalleryItem} className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        {editingGalleryId ? 'Edit Gallery Item' : 'Add Image to Gallery'}
                      </h2>
                      {editingGalleryId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGalleryId(null);
                            setNewGallery({
                              title: '',
                              category: 'Product Packaging',
                              imageUrl: '',
                              caption: '',
                            });
                          }}
                          className="text-xs font-semibold text-slate-600 hover:underline"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="gal-title" className="block text-xs font-semibold text-slate-700">
                          Image Title *
                        </label>
                        <input
                          id="gal-title"
                          type="text"
                          required
                          value={newGallery.title}
                          onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="gal-cat" className="block text-xs font-semibold text-slate-700">
                          Gallery Category
                        </label>
                        <select
                          id="gal-cat"
                          value={newGallery.category}
                          onChange={(e) =>
                            setNewGallery({
                              ...newGallery,
                              category: e.target.value as GalleryCategory,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                          <option value="Product Packaging">Product Packaging</option>
                          <option value="Brand Visuals">Brand Visuals</option>
                          <option value="Business Gallery">Business Gallery</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="gal-url" className="block text-xs font-semibold text-slate-700">
                          Image URL or Upload Image *
                        </label>
                        <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            id="gal-url"
                            type="text"
                            required
                            value={newGallery.imageUrl}
                            onChange={(e) =>
                              setNewGallery({ ...newGallery, imageUrl: e.target.value })
                            }
                            placeholder="/uploads/..."
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            {uploading ? 'Uploading...' : 'Upload Image'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  handleImageUpload(f, (url) =>
                                    setNewGallery((prev) => ({ ...prev, imageUrl: url }))
                                  );
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="gal-cap" className="block text-xs font-semibold text-slate-700">
                          Caption
                        </label>
                        <input
                          id="gal-cap"
                          type="text"
                          value={newGallery.caption}
                          onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="mt-4 rounded-lg bg-[#0E2A8C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1338BE]"
                    >
                      {editingGalleryId ? 'Save Gallery Changes' : 'Add Gallery Item'}
                    </button>
                  </form>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.gallery.map((item) => (
                      <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="aspect-[4/3] bg-slate-50">
                          <ResilientImage src={item.imageUrl} alt={item.title} />
                        </div>
                        <div className="flex items-center justify-between gap-2 p-4">
                          <div className="min-w-0">
                            <p className="text-xs text-slate-500">{item.category}</p>
                            <p className="truncate font-display text-sm font-bold text-slate-900">
                              {item.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGalleryId(item.id);
                                setNewGallery({
                                  title: item.title,
                                  category: item.category,
                                  imageUrl: item.imageUrl,
                                  caption: item.caption || '',
                                });
                              }}
                              aria-label={`Edit gallery item ${item.title}`}
                              className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  kind: 'gallery',
                                  id: item.id,
                                  label: item.title,
                                })
                              }
                              aria-label={`Delete gallery item ${item.title}`}
                              className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'content' && contentForm && (
                <form onSubmit={saveContent} className="space-y-8 rounded-xl border border-slate-200 bg-white p-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Manage Website Content
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Edit hero messaging, CTA buttons, About VAJRA copy, Why Choose cards, and Product Usage &amp; Safety instructions.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cnt-tagline" className="block text-xs font-semibold text-slate-700">
                        Hero Tagline
                      </label>
                      <input
                        id="cnt-tagline"
                        type="text"
                        value={contentForm.heroTagline}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroTagline: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cnt-headline" className="block text-xs font-semibold text-slate-700">
                        Hero Headline
                      </label>
                      <input
                        id="cnt-headline"
                        type="text"
                        value={contentForm.heroHeadline}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroHeadline: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cnt-primary-cta" className="block text-xs font-semibold text-slate-700">
                        Hero Primary Button Label
                      </label>
                      <input
                        id="cnt-primary-cta"
                        type="text"
                        value={contentForm.heroPrimaryCta}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroPrimaryCta: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cnt-secondary-cta" className="block text-xs font-semibold text-slate-700">
                        Hero Secondary Button Label
                      </label>
                      <input
                        id="cnt-secondary-cta"
                        type="text"
                        value={contentForm.heroSecondaryCta}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroSecondaryCta: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cnt-sub" className="block text-xs font-semibold text-slate-700">
                        Hero Subheadline
                      </label>
                      <textarea
                        id="cnt-sub"
                        rows={2}
                        value={contentForm.heroSubheadline}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroSubheadline: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cnt-about-title" className="block text-xs font-semibold text-slate-700">
                        About VAJRA Heading
                      </label>
                      <input
                        id="cnt-about-title"
                        type="text"
                        value={contentForm.aboutTitle}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, aboutTitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cnt-about-intro" className="block text-xs font-semibold text-slate-700">
                        About Introduction
                      </label>
                      <textarea
                        id="cnt-about-intro"
                        rows={2}
                        value={contentForm.aboutIntro}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, aboutIntro: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cnt-about-over" className="block text-xs font-semibold text-slate-700">
                        Brand Overview
                      </label>
                      <textarea
                        id="cnt-about-over"
                        rows={2}
                        value={contentForm.aboutOverview}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, aboutOverview: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cnt-about-biz" className="block text-xs font-semibold text-slate-700">
                        About Business Information Line
                      </label>
                      <textarea
                        id="cnt-about-biz"
                        rows={2}
                        value={contentForm.aboutBusinessInfo}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, aboutBusinessInfo: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Why Choose VAJRA Cards Editor */}
                  <div className="border-t border-slate-200 pt-6">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Why Choose VAJRA Cards
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {contentForm.whyChoose.map((wc, idx) => (
                        <div key={wc.id} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <label className="block text-xs font-semibold text-slate-700">
                            Card 0{idx + 1} Title
                          </label>
                          <input
                            type="text"
                            value={wc.title}
                            onChange={(e) => {
                              const next = [...contentForm.whyChoose];
                              next[idx] = { ...wc, title: e.target.value };
                              setContentForm({ ...contentForm, whyChoose: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <label className="block text-xs font-semibold text-slate-700">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={wc.description}
                            onChange={(e) => {
                              const next = [...contentForm.whyChoose];
                              next[idx] = { ...wc, description: e.target.value };
                              setContentForm({ ...contentForm, whyChoose: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Usage Guides Editor */}
                  {contentForm.usageGuides.length > 0 && (() => {
                    const safeIdx = Math.min(activeGuideIdx, contentForm.usageGuides.length - 1);
                    const guide = contentForm.usageGuides[safeIdx];
                    return (
                      <div className="border-t border-slate-200 pt-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            Product Usage &amp; Safety Guides
                          </h3>
                          <div className="flex flex-wrap gap-1.5">
                            {contentForm.usageGuides.map((g, idx) => (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setActiveGuideIdx(idx)}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                                  idx === safeIdx
                                    ? 'bg-[#0E2A8C] text-white'
                                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {g.productName}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Guide Display Name
                            </label>
                            <input
                              type="text"
                              value={guide.productName}
                              onChange={(e) => {
                                const next = [...contentForm.usageGuides];
                                next[safeIdx] = { ...guide, productName: e.target.value };
                                setContentForm({ ...contentForm, usageGuides: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Surface Preparation
                            </label>
                            <textarea
                              rows={2}
                              value={guide.surfacePrep}
                              onChange={(e) => {
                                const next = [...contentForm.usageGuides];
                                next[safeIdx] = { ...guide, surfacePrep: e.target.value };
                                setContentForm({ ...contentForm, usageGuides: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Application Steps (one per line)
                            </label>
                            <textarea
                              rows={4}
                              value={guide.steps.join('\n')}
                              onChange={(e) => {
                                const next = [...contentForm.usageGuides];
                                next[safeIdx] = {
                                  ...guide,
                                  steps: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                                };
                                setContentForm({ ...contentForm, usageGuides: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Safety &amp; Storage Notes (one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={guide.safetyNotes.join('\n')}
                              onChange={(e) => {
                                const next = [...contentForm.usageGuides];
                                next[safeIdx] = {
                                  ...guide,
                                  safetyNotes: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                                };
                                setContentForm({ ...contentForm, usageGuides: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <button
                    type="submit"
                    className="rounded-lg bg-[#0E2A8C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1338BE]"
                  >
                    Save Website Content
                  </button>
                </form>
              )}
            </>
          ) : null}
        </main>
      </div>

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => !deleting && setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="confirm-delete-title" className="font-display text-lg font-bold text-slate-900">
              Confirm Permanent Deletion
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently remove{' '}
              <strong className="text-slate-900">{confirmDelete.label}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={executeConfirmedDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
