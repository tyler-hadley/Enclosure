import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DDS Acoustical Specialties — Enclosure Quote Tool',
  description: 'Request a custom noise barrier curtain panel enclosure quote',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900 min-h-screen`}>
        <header className="bg-navy-900 text-white py-4 px-6 shadow-md">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent rounded flex items-center justify-center font-bold text-navy-900 text-lg">
                DDS
              </div>
              <div>
                <div className="font-bold text-lg leading-tight">DDS Acoustical Specialties</div>
                <div className="text-xs text-slate-300">Noise Barrier Curtain Panel Enclosures</div>
              </div>
            </div>
            <span className="text-sm text-slate-300 hidden sm:block">Enclosure Quote Tool</span>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
        <footer className="text-center text-xs text-slate-400 py-6">
          © {new Date().getFullYear()} DDS Acoustical Specialties. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
