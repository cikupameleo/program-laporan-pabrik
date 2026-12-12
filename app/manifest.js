export default function manifest() {
  return {
    name: 'Laporan Pabrik — PT. Meleo Mahkota Abadi',
    short_name: 'Laporan Pabrik',
    description: 'Laporan pabrik PT. Meleo Mahkota Abadi: stok bahan baku, laporan stok harian pasta/pigmen/finish good, dan hasil produksi mesin tas & injection.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#14532d',
    lang: 'id',
    icons: [
      { src: '/icon-192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
