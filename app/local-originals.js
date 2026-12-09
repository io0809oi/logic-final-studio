/* Origin-private copies of originals supplied by the reader. */
const LocalOriginals = (() => {
  const refs = globalThis.MATERIALS;
  const byHash = new Map(refs.map(ref => [ref.sha256, ref]));
  const byKey = new Map(refs.map(ref => [ref.key, ref]));
  const memory = new Map();
  let connection;

  function database() {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        const req = indexedDB.open('logic-final-studio-originals', 1);
        req.onupgradeneeded = () => { req.result.createObjectStore('originals'); };
        req.onsuccess = () => {
          const database = req.result;
          database.onversionchange = () => { database.close(); connection = undefined; };
          resolve(database);
        };
        req.onerror = () => reject(req.error);
      }).catch(error => { connection = undefined; throw error; });
    }
    return connection;
  }

  async function get(key) {
    const ref = byKey.get(key);
    if (!ref) return null;
    if (memory.has(ref.sha256)) return memory.get(ref.sha256);
    try {
      const db = await database();
      return await new Promise((resolve, reject) => {
        const req = db.transaction('originals').objectStore('originals').get(ref.sha256);
        req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
        req.onerror = () => reject(req.error);
      });
    } catch { return null; }
  }

  async function stage(bytes, accepted, expected) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
    const ref = byHash.get(hash);
    if (!ref || (expected && expected.key !== ref.key)) return false;
    accepted.set(hash, new Blob([bytes], {type: ref.type === 'pdf' ? 'application/pdf' : 'image/png'}));
    return true;
  }

  function offlineEntries(html) {
    // Parse only the JSON literal emitted by the offline package.
    const match = /<script>\s*globalThis\.MATERIALS\s*=\s*\[/.exec(html);
    if (!match) throw Error('자료가 포함된 논리연습실.html 파일을 선택하세요.');
    const start = match.index + match[0].length - 1;
    const end = html.indexOf('];', start);
    if (end === -1) throw Error('오프라인 파일의 자료 목록을 읽을 수 없습니다.');
    const entries = JSON.parse(html.slice(start, end + 1));
    if (!Array.isArray(entries) || entries.length > 200) throw Error('자료 목록 형식을 확인하세요.');
    return entries;
  }

  async function importFiles(files, notify) {
    if (!crypto.subtle) throw Error('보안 연결(HTTPS)에서 자료를 연결할 수 있습니다.');
    const accepted = new Map();
    let ignored = 0;
    for (const file of files) {
      if (file.size > 64 * 1024 * 1024) { ignored++; continue; }
      if (/\.html?$/i.test(file.name) || file.type === 'text/html') {
        const entries = offlineEntries(await file.text());
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const expected = byKey.get(entry?.key);
          if (!expected || typeof entry.data !== 'string') { ignored++; continue; }
          notify('오프라인 자료 확인 중 · '+(i+1)+' / '+entries.length);
          try {
            const decoded = atob(entry.data);
            const bytes = new Uint8Array(decoded.length);
            for (let n=0; n<decoded.length; n++) bytes[n]=decoded.charCodeAt(n);
            if (!await stage(bytes, accepted, expected)) ignored++;
          } catch { ignored++; }
        }
      } else {
        notify('선택한 파일 확인 중 · '+file.name);
        if (!await stage(await file.arrayBuffer(), accepted)) ignored++;
      }
    }
    if (!accepted.size) throw Error('이 자료 목록과 일치하는 원본이 없습니다. 강의 PDF, 후기 사진 또는 자료가 포함된 논리연습실.html을 선택하세요.');
    let persistent = true;
    try {
      const db = await database();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('originals', 'readwrite');
        const store = tx.objectStore('originals');
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
        for (const [hash, blob] of accepted) store.put(blob, hash);
      });
    } catch {
      persistent = false;
      for (const [hash, blob] of accepted) memory.set(hash, blob);
    }
    return {count: accepted.size, ignored, persistent};
  }

  return {get, importFiles};
})();
