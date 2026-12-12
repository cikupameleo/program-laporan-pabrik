import { NextResponse } from 'next/server';
import { readDoc, writeDoc, DEFAULT_MATERIALS, DEFAULT_DAILY_ITEMS, DEFAULT_CIKUPA } from '@/lib/db';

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
  const doc = {
    materials: Array.isArray(body.materials) && body.materials.length ? body.materials : JSON.parse(JSON.stringify(DEFAULT_MATERIALS)),
    dailyItems: Array.isArray(body.dailyItems) && body.dailyItems.length ? body.dailyItems : JSON.parse(JSON.stringify(DEFAULT_DAILY_ITEMS)),
    cikupa: Array.isArray(body.cikupa) ? body.cikupa : JSON.parse(JSON.stringify(DEFAULT_CIKUPA)),
    stockEntries: Array.isArray(body.stockEntries) ? body.stockEntries : [],
    dailyStock: body.dailyStock && typeof body.dailyStock === 'object' ? body.dailyStock : {},
    productionEntries: Array.isArray(body.productionEntries) ? body.productionEntries : [],
    dailyNotes: body.dailyNotes && typeof body.dailyNotes === 'object' ? body.dailyNotes : {},
  };
  await writeDoc(doc);
  return NextResponse.json({ ok: true });
}
