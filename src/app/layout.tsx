import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'AquaWise Irrigation',
  description: 'A Sensor-Based Smart Irrigation System with Crop Intelligence and Rainwater Harvesting.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-cover bg-fixed" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1590575988925-5551ba79a2dc?q=80&w=2070&auto=format&fit=crop')" }}>
        <div className="bg-background/80 backdrop-blur-sm">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
