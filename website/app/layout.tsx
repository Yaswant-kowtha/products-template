import { cssVars } from '@repo/ui-tokens';
import type { Metadata } from 'next';
import { branding } from '@repo/config';
import './globals.css';

export const metadata: Metadata = {
    title: { default: branding.appName, template: `%s | ${branding.appName}` },
    description: branding.tagline,
    icons: { icon: branding.faviconUrl },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <style>{cssVars}</style>
            </head>
            <body>{children}</body>
        </html>
    );
}
