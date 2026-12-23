'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';

const ADMIN_TABS = [
  { href: '/admin/cms', label: 'Website Content' },
  { href: '/admin/lenders', label: 'Lenders & Rules' },
  { href: '/admin/applications', label: 'Applications' },
  { href: '/admin/enquiries', label: 'Enquiries' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const router = useRouter();

  if (pathname === '/admin') {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  const handleSignOut = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('snd_admin_token');
      localStorage.removeItem('token');
      document.cookie = 'snd_admin_token=; Max-Age=0; path=/';
    }
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-950">
      {/* Hide public floating chat widgets inside Admin workspace */}
      <style jsx global>{`
        button[aria-label*="Ask SND"],
        a[href*="wa.me"],
        .snd-chat-widget,
        .whatsapp-float {
          display: none !important;
        }
      `}</style>

      {/* Admin Sub-Navigation Bar */}
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mr-1 inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Admin Console
            </span>

            <nav className="flex flex-wrap items-center gap-2" aria-label="Admin Navigation">
              {ADMIN_TABS.map((tab) => {
                const isActive =
                  pathname === tab.href || pathname.startsWith(`${tab.href}/`);

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 shadow-sm ring-2 ring-emerald-600'
                        : 'border border-amber-300 bg-amber-300/80 text-slate-950 hover:bg-amber-400 hover:shadow-sm'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="h-2.5 w-2.5 rounded-full bg-emerald-600"
                        aria-hidden="true"
                      />
                    )}
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm transition-all duration-150 hover:border-red-600 hover:bg-red-600 hover:text-white active:scale-[0.99]"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Main Admin Workspace Card Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
