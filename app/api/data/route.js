import { NextResponse } from 'next/server';
import { readDoc, readDocStrict, writeDoc, DEFAULT_MATERIALS, DEFAULT_DAILY_ITEMS, DEFAULT_CIKUPA } from '@/lib/db';
import { mergeDocs } from '@/lib/merge';

export async function GET() {
  const doc = await readDoc();
  return NextResponse.json(doc);
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad json' }, { status: 400 });
  }
  const incoming = {
    materials: Array.isArray(body.materials) && body.materials.length ? body.materials : JSON.parse(JSON.stringify(DEFAULT_MATERIALS)),
    dailyItems: Array.isArray(body.dailyItems) && body.dailyItems.length ? body.dailyItems : JSON.parse(JSON.stringify(DEFAULT_DAILY_ITEMS)),
    cikupa: Array.isArray(body.cikupa) ? body.cikupa : JSON.parse(JSON.stringify(DEFAULT_CIKUPA)),
    stockEntries: Array.isArray(body.stockEntries) ? body.stockEntries : [],
    dailyStock: body.dailyStock && typeof body.dailyStock === 'object' ? body.dailyStock : {},
    productionEntries: Array.isArray(body.productionEntries) ? body.productionEntries : [],
    injectionEntries: Array.isArray(body.injectionEntries) ? body.injectionEntries : [],
    injectionPcsEntries: Array.isArray(body.injectionPcsEntries) ? body.injectionPcsEntries : [],
    packingEntries: Array.isArray(body.packingEntries) ? body.packingEntries : [],
    dailyNotes: body.dailyNotes && typeof body.dailyNotes === 'object' ? body.dailyNotes : {},
  };
  // Gabungkan dengan dokumen tersimpan: hanya perubahan yang disebut klien
  // (body._merge) yang diterapkan, supaya halaman lama / perangkat lain
  // tidak menimpa data. Bila dokumen tersimpan gagal dibaca, batalkan
  // simpan (jangan menimpa).
  let merged;
  try {
    const serverDoc = await readDocStrict();
    merged = mergeDocs(serverDoc, incoming, body._merge);
  } catch {
    return NextResponse.json({ ok: false, error: 'read failed' }, { status: 500 });
  }
  await writeDoc(merged);
  // Kembalikan dokumen hasil gabungan agar klien bisa menyegarkan tampilannya.
  return NextResponse.json({ ok: true, doc: merged });
}
