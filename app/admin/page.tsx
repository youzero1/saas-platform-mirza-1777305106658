'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Listing, CreateListingPayload, ListingStatus } from '@/types/listing';

interface FormState {
  title: string;
  price: string;
  description: string;
  status: ListingStatus;
}

const emptyForm: FormState = { title: '', price: '', description: '', status: 'published' };

export default function AdminPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'create' | 'manage'>('create');

  useEffect(() => {
    fetchAllListings();
  }, []);

  async function fetchAllListings() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/listings');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch.');
      setListings(json.listings ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  }

  function validateForm(): boolean {
    const errors: Partial<FormState> = {};
    if (!form.title.trim()) errors.title = 'Title is required.';
    if (!form.price.trim()) {
      errors.price = 'Price is required.';
    } else if (isNaN(Number(form.price)) || Number(form.price) < 0) {
      errors.price = 'Price must be a valid non-negative number.';
    }
    if (!form.description.trim()) errors.description = 'Description is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    setSuccessMsg(null);
    setError(null);

    const payload: CreateListingPayload = {
      title: form.title.trim(),
      price: Number(form.price),
      description: form.description.trim(),
      status: form.status,
    };

    try {
      if (editingId) {
        const res = await fetch(`/api/listings/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to update.');
        setSuccessMsg('Listing updated successfully!');
      } else {
        const res = await fetch('/api/listings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to create.');
        setSuccessMsg('Listing created successfully!');
      }
      setForm(emptyForm);
      setEditingId(null);
      setFormErrors({});
      await fetchAllListings();
      setActiveTab('manage');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(listing: Listing) {
    setForm({
      title: listing.title,
      price: String(listing.price),
      description: listing.description,
      status: listing.status,
    });
    setEditingId(listing.id);
    setFormErrors({});
    setSuccessMsg(null);
    setActiveTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
    setFormErrors({});
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      const res = await fetch(`/api/listings/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete.');
      setSuccessMsg('Listing deleted.');
      setDeleteConfirm(null);
      await fetchAllListings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    }
  }

  function formatPrice(price: number) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-900 text-white shadow">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-2xl">🚗</span>
            <span className="font-bold text-xl tracking-tight">AutoList SaaS</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-blue-300 text-sm hidden sm:block">Admin Panel</span>
            <Link
              href="/listings"
              className="bg-white/10 border border-white/20 text-white font-medium px-4 py-2 rounded-lg text-sm hover:bg-white/20 transition-colors"
            >
              View Public Page →
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900">Listing Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create, edit, and manage your vehicle inventory.</p>
        </div>

        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-5 py-3 mb-5 flex items-center gap-2 text-sm">
            <span>✅</span> {successMsg}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-3 mb-5 text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'create'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {editingId ? '✏️ Edit Listing' : '➕ New Listing'}
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'manage'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📋 Manage Listings
            {listings.length > 0 && (
              <span className="ml-2 bg-gray-100 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {listings.length}
              </span>
            )}
          </button>
        </div>

        {/* Create / Edit Form */}
        {activeTab === 'create' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 max-w-2xl">
            <h2 className="text-lg font-bold text-gray-800 mb-5">
              {editingId ? 'Edit Listing' : 'Create New Listing'}
            </h2>
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. 2021 Toyota Camry SE"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    formErrors.title ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {formErrors.title && <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price (USD) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, price: e.target.value })}
                    placeholder="25000"
                    className={`w-full border rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.price ? 'border-red-400 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                </div>
                {formErrors.price && <p className="text-red-500 text-xs mt-1">{formErrors.price}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description *</label>
                <textarea
                  value={form.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the vehicle — mileage, condition, features…"
                  rows={4}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                    formErrors.description ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {formErrors.description && <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
                <select
                  value={form.status}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    setForm({ ...form, status: e.target.value as ListingStatus })
                  }
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="published">Published (visible to public)</option>
                  <option value="draft">Draft (hidden from public)</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-xl text-sm hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {submitting ? 'Saving…' : editingId ? 'Update Listing' : 'Create Listing'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-gray-500 hover:text-gray-700 text-sm font-medium px-4 py-2.5"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Manage Tab */}
        {activeTab === 'manage' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-3 text-gray-500">Loading…</span>
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <div className="text-4xl mb-3">📋</div>
                <p className="font-medium">No listings yet.</p>
                <p className="text-sm mt-1">
                  <button
                    onClick={() => setActiveTab('create')}
                    className="text-blue-500 underline"
                  >
                    Create your first listing
                  </button>
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Title</th>
                      <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Price</th>
                      <th className="text-left px-5 py-3.5 font-semibold text-gray-600 hidden md:table-cell">Description</th>
                      <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Status</th>
                      <th className="text-left px-5 py-3.5 font-semibold text-gray-600 hidden sm:table-cell">Created</th>
                      <th className="text-right px-5 py-3.5 font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {listings.map((listing) => (
                      <tr key={listing.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-4 font-medium text-gray-900 max-w-[180px] truncate">{listing.title}</td>
                        <td className="px-5 py-4 text-blue-600 font-bold whitespace-nowrap">{formatPrice(listing.price)}</td>
                        <td className="px-5 py-4 text-gray-500 hidden md:table-cell max-w-[240px] truncate">{listing.description}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                              listing.status === 'published'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {listing.status === 'published' ? '● Published' : '○ Draft'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-400 text-xs hidden sm:table-cell whitespace-nowrap">
                          {new Date(listing.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => startEdit(listing)}
                              className="text-blue-600 hover:text-blue-800 font-medium text-xs px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                              Edit
                            </button>
                            {deleteConfirm === listing.id ? (
                              <>
                                <button
                                  onClick={() => handleDelete(listing.id)}
                                  className="text-white bg-red-500 hover:bg-red-600 font-medium text-xs px-3 py-1.5 rounded-lg transition-colors"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(null)}
                                  className="text-gray-500 hover:text-gray-700 text-xs px-2 py-1.5"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirm(listing.id)}
                                className="text-red-500 hover:text-red-700 font-medium text-xs px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
