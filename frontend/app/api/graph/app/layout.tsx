import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Corporate Ownership Graph',
  description: 'Real Rails Intelligence Library - Governance & Trust',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#030712] text-gray-100">{children}</body>
    </html>
  );
}
