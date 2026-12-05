/* The published lab can open Ethan's supplemental course packet in the importing browser. */
(() => {
  'use strict';
  const curriculum = window.ASTRFinalCourse;
  const native = window.ASTRFinalPrivate;
  const paths = new Map();
  const baseSources = window.ASTRFinalSources || {url: value => value};
  const key = 'verified-packet';
  let database;
  function openDatabase() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open('astr1102-final-focus-evidence-v1', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return database;
  }
  async function access(mode, operation) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', mode);
      const request = operation(tx.objectStore('files'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () => reject(tx.error || Error('Could not save the course packet.'));
    });
  }
  async function parse(file) {
    const bytes = await file.arrayBuffer();
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2,'0')).join('');
    if (digest !== curriculum.digest) throw Error('Choose ASTR1102-Final-Focus-Sources.json from the private Study Lab folder.');
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function url(value) {
    if (!value) return '';
    const [file, fragment] = value.split('#');
    const match = /^focus-figures\/(bar|granules)\.jpg$/.exec(file);
    if (match && api.loaded) return url('evidence/figures/' + match[1] + '.jpg');
    if (!file.startsWith('evidence/')) return baseSources.url(value);
    if (native) return value;
    return paths.has(file) ? paths.get(file) + (fragment ? '#' + fragment : '') : '#/topic/questions/pastExam';
  }
  function assemble(pack) {
    api.archive = pack?.archive || [];
    api.loaded = !!pack;
    if (pack?.assets) for (const [name, data] of Object.entries(pack.assets)) {
      const [head, encoded] = data.split(',');
      const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
      paths.set('evidence/' + name, URL.createObjectURL(new Blob([bytes], {type:head.slice(5,-7)})));
    }
    window.ASTR1102_FOCUS = {units:curriculum.units};
    window.ASTR1102_FOCUS_ASSESSMENT = {version:curriculum.version, questions:[...(pack?.questions || []), ...curriculum.gaps]};
    window.ASTR1102_MOCK_ASSESSMENT = {questions:curriculum.mocks};
    window.ASTR1102_MOCK_FORMS = curriculum.forms;
  }
  const api = window.ASTRFinalEvidence = {
    archive:[], loaded:false, error:'', localLinks:native?.localLinks || {}, url,
    async install(file) { if (!file) return; await parse(file); await access('readwrite',store=>store.put(file,key)); location.reload(); }
  };
  if (!window.ASTRFinalSources) window.ASTRFinalSources = baseSources;
  window.ASTR1102_FINAL_STUDY.simulatorKey = 'astr1102-final-simulator-attempts-v1';
  if (native) { assemble(native); api.ready = Promise.resolve(); }
  else {
    assemble(null);
    api.ready = (async () => {
      try {const file = await access('readonly',s=>s.get(key));if(file) assemble(await parse(file));}
      catch (err) {api.error = err.message;}
    })();
  }
})();
