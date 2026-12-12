export const metadata = {
  title: 'Laporan Pabrik — PT. Meleo Mahkota Abadi',
  description: 'Aplikasi laporan pabrik PT. Meleo Mahkota Abadi: stok bahan baku, laporan stok harian, dan hasil produksi mesin tas & injection.',
  icons: {
    icon: '/icon-192',
    apple: '/icon-192',
  },
  appleWebApp: {
    capable: true,
    title: 'Laporan Pabrik',
    statusBarStyle: 'default',
  },
};

export const viewport = {
  themeColor: '#14532d',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', background: '#f3f4f6', color: '#1f2937' }}>
        {children}
      </body>
    </html>
  );
}
