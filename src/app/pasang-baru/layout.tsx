import type { Metadata } from 'next';
import '../globals.css';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { FloatingWhatsApp } from '@/components/floating-whatsapp';

// Domain kanonis situs. JANGAN pakai process.env.VERCEL_URL — nilainya adalah
// host deployment vercel.app, bukan domain sendiri.
const siteUrl = 'https://myrepublicpasangbaru.my.id';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Promo Spesial MyRepublic - Gratis Instalasi!',
  description: 'Daftar internet MyRepublic sekarang dan dapatkan gratis biaya instalasi senilai Rp500.000. Internet cepat, unlimited, dan stabil untuk Anda.',
  robots: {
    index: false, 
    follow: false,
  }
};

function LandingPageHeader() {
    return (
        <header className="py-4 border-b">
            <div className="container mx-auto flex justify-between items-center px-4">
                 <Image 
                    src="https://i.ibb.co/7MP29XK/Picsart-25-11-28-12-55-53-228.png"
                    alt="MyRepublic Logo"
                    width={150}
                    height={40}
                    className="object-contain"
                />
                <div className="text-right">
                    <p className="font-semibold text-foreground">Mira Velicia</p>
                    <p className="text-sm text-muted-foreground">Sales Executive</p>
                </div>
            </div>
        </header>
    )
}

function LandingPageFooter() {
    return (
        <footer className="bg-muted py-4 mt-8">
            <div className="container mx-auto text-center text-muted-foreground text-sm">
                <p>© {new Date().getFullYear()} MyRepublic - Penawaran Khusus Pemasaran Online.</p>
            </div>
        </footer>
    )
}

export default function PasangBaruLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={cn('min-h-screen bg-background font-body antialiased')}>
        <LandingPageHeader />
        <main>{children}</main>
        <LandingPageFooter />
        <FloatingWhatsApp />
    </div>
  );
}
