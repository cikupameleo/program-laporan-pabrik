// Penggabungan dokumen saat menyimpan (perbaikan 14 Des 2026).
//
// Masalah lama: setiap perangkat mengirim SELURUH dokumen dari halaman yang
// sedang dibuka. Kalau halaman sudah terbuka lama atau dua orang menyimpan
// berdekatan, simpanan terakhir menimpa simpanan sebelumnya — entri/sel
// orang lain hilang tanpa pesan error.
//
// Sekarang klien mengirim daftar perubahan yang benar-benar dibuatnya
// (body._merge), dan server hanya menerapkan perubahan itu ke dokumen
// tersimpan:
// - materials/dailyItems/stockEntries/productionEntries/injectionEntries/
//   injectionPcsEntries/packingEntries: per id yang
//   diubah/dihapus pengirim; selebihnya mengikuti server;
// - dailyStock: per sel ("<tanggal>|<kategori>|<itemId>") yang diubah/
//   dihapus pengirim; sel lain mengikuti server;
// - dailyNotes: per kunci yang diubah/dihapus pengirim;
// - cikupa: barisnya tidak punya id, jadi tabel ini diterapkan utuh hanya
//   bila pengirim benar-benar mengubahnya; bila tidak, mengikuti server.
// Klien lama yang belum mengirim _merge tetap bisa menyimpan (gabungan per
// id/sel, dokumen masuk menang) sampai halamannya diperbarui.

function mergeList(serverList, incomingList, spec) {
  const server = Array.isArray(serverList) ? serverList : [];
  const incoming = Array.isArray(incomingList) ? incomingList : [];
  const byId = new Map();
  const order = [];
  const noId = [];

  const put = (item) => {
    if (!item || typeof item !== 'object') return;
    if (item.id === undefined || item.id === null || item.id === '') {
      noId.push(item);
      return;
    }
    if (!byId.has(item.id)) order.push(item.id);
    byId.set(item.id, item);
  };

  server.forEach(put);

  let deleted = new Set();
  if (spec && typeof spec === 'object') {
    const changed = new Set(Array.isArray(spec.changed) ? spec.changed : []);
    deleted = new Set(Array.isArray(spec.deleted) ? spec.deleted : []);
    incoming.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      if (item.id === undefined || item.id === null || item.id === '') {
        noId.push(item);
        return;
      }
      if (changed.has(item.id)) put(item);
    });
  } else {
    incoming.forEach(put);
  }

  const merged = [];
  for (const id of order) {
    if (!deleted.has(id)) merged.push(byId.get(id));
  }
  const seen = new Set(merged.map((item) => JSON.stringify(item)));
  for (const item of noId) {
    const key = JSON.stringify(item);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

function splitCellId(cellId) {
  const i = String(cellId).lastIndexOf('|');
  if (i < 0) return null;
  return [String(cellId).slice(0, i), String(cellId).slice(i + 1)];
}

function mergeDailyStock(serverDS, incomingDS, spec) {
  const server = serverDS && typeof serverDS === 'object' ? serverDS : {};
  const incoming = incomingDS && typeof incomingDS === 'object' ? incomingDS : {};
  const merged = {};
  for (const key of Object.keys(server)) {
    merged[key] = { ...(server[key] || {}) };
  }
  if (spec && typeof spec === 'object') {
    const changed = Array.isArray(spec.changed) ? spec.changed : [];
    const deleted = Array.isArray(spec.deleted) ? spec.deleted : [];
    for (const cellId of changed) {
      const parts = splitCellId(cellId);
      if (!parts) continue;
      const [key, itemId] = parts;
      const cell = incoming[key] ? incoming[key][itemId] : undefined;
      if (cell !== undefined) {
        if (!merged[key]) merged[key] = {};
        merged[key][itemId] = cell;
      }
    }
    for (const cellId of deleted) {
      const parts = splitCellId(cellId);
      if (!parts) continue;
      const [key, itemId] = parts;
      if (merged[key]) delete merged[key][itemId];
    }
  } else {
    // Klien lama: gabungan per sel, sel masuk menang.
    for (const key of Object.keys(incoming)) {
      merged[key] = { ...(merged[key] || {}), ...(incoming[key] || {}) };
    }
  }
  for (const key of Object.keys(merged)) {
    if (!merged[key] || Object.keys(merged[key]).length === 0) delete merged[key];
  }
  return merged;
}

function mergeNotes(serverNotes, incomingNotes, spec) {
  const server = serverNotes && typeof serverNotes === 'object' ? serverNotes : {};
  const incoming = incomingNotes && typeof incomingNotes === 'object' ? incomingNotes : {};
  if (spec && typeof spec === 'object') {
    const merged = { ...server };
    const changed = Array.isArray(spec.changed) ? spec.changed : [];
    const deleted = Array.isArray(spec.deleted) ? spec.deleted : [];
    for (const key of changed) {
      if (incoming[key] !== undefined) merged[key] = incoming[key];
    }
    for (const key of deleted) delete merged[key];
    return merged;
  }
  return { ...server, ...incoming };
}

export function mergeDocs(serverDoc, incomingDoc, mergeSpec) {
  const server = serverDoc || {};
  const incoming = incomingDoc || {};
  const spec = mergeSpec && typeof mergeSpec === 'object' ? mergeSpec : null;
  return {
    materials: mergeList(server.materials, incoming.materials, spec ? spec.materials : undefined),
    dailyItems: mergeList(server.dailyItems, incoming.dailyItems, spec ? spec.dailyItems : undefined),
    // Tabel Cikupa tanpa id: terapkan utuh hanya bila pengirim mengubahnya.
    cikupa: !spec || spec.cikupa ? (Array.isArray(incoming.cikupa) ? incoming.cikupa : []) : (Array.isArray(server.cikupa) ? server.cikupa : []),
    stockEntries: mergeList(server.stockEntries, incoming.stockEntries, spec ? spec.stockEntries : undefined),
    dailyStock: mergeDailyStock(server.dailyStock, incoming.dailyStock, spec ? spec.dailyStock : undefined),
    productionEntries: mergeList(server.productionEntries, incoming.productionEntries, spec ? spec.productionEntries : undefined),
    injectionEntries: mergeList(server.injectionEntries, incoming.injectionEntries, spec ? spec.injectionEntries : undefined),
    injectionPcsEntries: mergeList(server.injectionPcsEntries, incoming.injectionPcsEntries, spec ? spec.injectionPcsEntries : undefined),
    packingEntries: mergeList(server.packingEntries, incoming.packingEntries, spec ? spec.packingEntries : undefined),
    dailyNotes: mergeNotes(server.dailyNotes, incoming.dailyNotes, spec ? spec.dailyNotes : undefined),
  };
}
