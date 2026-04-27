'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Listing } from '@/types/listing';

export default function PublicListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchListings();
  }, []);

  async function fetchListings() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/listings');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch listings.');
      setListings(json.listings ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  }

  const filtered = listings.filter(
    (l) =>
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.description.toLowerCase().includes(search.toLowerCase())
  );

  function formatPrice(price: number) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-2xl">🚗</span>
            <span className="font-bold text-xl tracking-tight">AutoList SaaS</span>
          </Link>
          <Link
            href="/admin"
            className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-lg text-sm hover:bg-blue-50 transition-colors"
          >
            Admin Panel
          </Link>
        </div>
      </header>

      {/* Page title */}
      <div className="bg-blue-800 text-white py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold mb-2">Available Vehicles</h1>
          <p className="text-blue-200">Browse our current inventory of quality vehicles.</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by title or description…"
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="w-full sm:w-80 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="ml-3 text-gray-500">Loading listings…</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 mb-6">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">🚗</div>
            <p className="text-lg font-medium">No listings found.</p>
            <p className="text-sm mt-1">Check back soon or adjust your search.</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <p className="text-sm text-gray-500 mb-4">{filtered.length} vehicle{filtered.length !== 1 ? 's' : ''} found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((listing) => (
                <div
                  key={listing.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
                >
                  <div className="h-3 bg-gradient-to-r from-blue-500 to-blue-700"></div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h2 className="font-bold text-lg text-gray-900 leading-snug">{listing.title}</h2>
                      <span className="ml-2 shrink-0 bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                        Published
                      </span>
                    </div>
                    <p className="text-blue-600 font-extrabold text-2xl mb-3">{formatPrice(listing.price)}</p>
                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">{listing.description}</p>
                    <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
                      Listed {new Date(listing.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
