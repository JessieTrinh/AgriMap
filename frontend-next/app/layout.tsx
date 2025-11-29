import './globals.css';
import { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'AgriMap Saskatchewan - Real-Time Crop Intelligence',
  description: 'Turn crop reports into real-time heat maps. Early warning system for Saskatchewan farmers with AI-powered pest, disease, weather, and soil monitoring.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <AuthProvider>
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
