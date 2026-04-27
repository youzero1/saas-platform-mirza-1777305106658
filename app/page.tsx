import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚗</span>
          <span className="text-white font-bold text-xl tracking-tight">AutoList SaaS</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/listings"
            className="text-blue-100 hover:text-white transition-colors text-sm font-medium"
          >
            Browse Listings
          </Link>
          <Link
            href="/admin"
            className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-lg text-sm hover:bg-blue-50 transition-colors shadow"
          >
            Admin Panel
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-700/50 border border-blue-500/40 text-blue-200 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse"></span>
          Live Platform
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6 max-w-3xl">
          The Smarter Way to List Your Vehicles
        </h1>
        <p className="text-blue-200 text-lg md:text-xl max-w-xl mb-10">
          Publish, manage, and showcase your inventory with a professional-grade listing tool built for modern car dealers.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/listings"
            className="bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl text-base shadow-lg hover:bg-blue-50 transition-colors"
          >
            View Listings
          </Link>
          <Link
            href="/admin"
            className="bg-blue-500/30 border border-blue-400/40 text-white font-bold px-8 py-3.5 rounded-xl text-base hover:bg-blue-500/50 transition-colors"
          >
            Go to Admin →
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto w-full px-6 pb-20 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { icon: '📋', title: 'Easy Listings', desc: 'Add and publish vehicles in seconds with a simple form.' },
          { icon: '✏️', title: 'Edit Anytime', desc: 'Update titles, prices, and descriptions whenever you need.' },
          { icon: '🌐', title: 'Public Storefront', desc: 'Customers see only active, published listings automatically.' },
        ].map((f) => (
          <div key={f.title} className="bg-white/10 border border-white/20 rounded-2xl p-6 text-left backdrop-blur">
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="text-white font-bold text-lg mb-1">{f.title}</h3>
            <p className="text-blue-200 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="text-center text-blue-300/60 text-xs pb-6">
        © {new Date().getFullYear()} AutoList SaaS — All rights reserved.
      </footer>
    </main>
  );
}
