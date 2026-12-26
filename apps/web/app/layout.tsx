import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StayBd — Book Stays Across Bangladesh',
  description: 'Demo booking platform for StayBd client overview',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
