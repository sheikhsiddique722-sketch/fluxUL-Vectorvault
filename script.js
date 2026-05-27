
// ===== GLOBAL STATE (localStorage-backed) =====
const State = {
  _load(key, def) { try { return JSON.parse(localStorage.getItem('vv_'+key)) || def; } catch(e) { return def; } },
  _save(key, val) { try { localStorage.setItem('vv_'+key, JSON.stringify(val)); } catch(e) {} },
  get datasets() { return this._load('datasets', defaultDatasets); },
  set datasets(v) { this._save('datasets', v); },
  get jobs() { return this._load('jobs', defaultJobs); },
  set jobs(v) { this._save('jobs', v); },
  get apiKeys() { return this._load('apiKeys', defaultApiKeys); },
  set apiKeys(v) { this._save('apiKeys', v); },
};

const fileIcons = { JSON: '📄', CSV: '📊', MD: '📝', PDF: '📕', DOCX: '📘', TXT: '📃', JSONL: '📄' };

const defaultDatasets = [
  { id: 'd1', name: 'docs-v3.json', type: 'JSON', size: '1.2 GB', vectors: '482,391', status: 'active', date: 'Apr 12, 2025' },
  { id: 'd2', name: 'products-catalog.csv', type: 'CSV', size: '890 MB', vectors: '210,847', status: 'active', date: 'Apr 10, 2025' },
  { id: 'd3', name: 'support-faq.md', type: 'MD', size: '42 MB', vectors: '48,291', status: 'active', date: 'Apr 8, 2025' },
  { id: 'd4', name: 'blog-posts.json', type: 'JSON', size: '320 MB', vectors: '92,100', status: 'processing', date: 'Apr 7, 2025' },
  { id: 'd5', name: 'legal-docs.pdf', type: 'PDF', size: '180 MB', vectors: '31,204', status: 'active', date: 'Mar 28, 2025' },
  { id: 'd6', name: 'hr-policy.docx', type: 'DOCX', size: '12 MB', vectors: '—', status: 'failed', date: 'Mar 20, 2025' },
];

const defaultJobs = [
  { id: 'j1', dataset: 'docs-v3', model: 'OpenAI ada-002', status: 'complete', vectors: '482,391', time: '4m 12s', progress: 100 },
  { id: 'j2', dataset: 'research-papers', model: 'text-embedding-3-large', status: 'processing', vectors: '180,000 / 412,000', time: 'Running...', progress: 43 },
  { id: 'j3', dataset: 'blog-posts', model: 'Cohere embed-v3', status: 'processing', vectors: '62,100 / 92,100', time: 'Running...', progress: 67 },
  { id: 'j4', dataset: 'support-faq', model: 'OpenAI ada-002', status: 'complete', vectors: '48,291', time: '1m 08s', progress: 100 },
  { id: 'j5', dataset: 'products-catalog', model: 'text-embedding-3-small', status: 'complete', vectors: '210,847', time: '2m 44s', progress: 100 },
  { id: 'j6', dataset: 'hr-policy', model: 'OpenAI ada-002', status: 'failed', vectors: '—', time: 'Failed', progress: 23 },
];

const defaultApiKeys = [
  { id: 'k1', name: 'Production', key: 'vv_live_sk_3f8a9b2c1d4e5f6a', created: 'Apr 1, 2025' },
  { id: 'k2', name: 'Staging', key: 'vv_test_sk_9a1b2f3e4c5d6e7b', created: 'Mar 15, 2025' },
];

// ===== MODAL SYSTEM =====
function openModal(html) {
  let overlay = document.getElementById('modalOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'modalOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(4px);';
    overlay.addEventListener('click', function(e){ if(e.target===overlay) closeModal(); });
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `<div style="background:var(--surface);border:1px solid var(--border2);border-radius:var(--radius);padding:1.75rem;width:100%;max-width:480px;position:relative;animation:modalIn 0.2s ease;">${html}</div>`;
  overlay.style.display = 'flex';
}
function closeModal() {
  const o = document.getElementById('modalOverlay');
  if (o) o.style.display = 'none';
}
// Add modal animation
const style = document.createElement('style');
style.textContent = '@keyframes modalIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}';
document.head.appendChild(style);

// ===== PAGE ROUTING =====
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (!target) { toast('Page not found: '+page,'error'); return; }
  target.classList.add('active');
  const nav = document.getElementById('mainNav');
  const links = document.getElementById('marketingNavLinks');
  const actions = document.getElementById('marketingNavActions');
  if (page === 'dashboard') {
    nav.style.display = 'none';
    setTimeout(() => { initCharts(); renderDatasetsTable(); renderApiKeysList(); }, 100);
  } else {
    nav.style.display = 'flex';
    if (links) links.style.display = page === 'marketing' ? 'flex' : 'none';
    if (actions) actions.style.display = 'flex';
  }
  window.scrollTo(0,0);
  closeModal();
}

function navScrollTo(sectionId) {
  if (!document.getElementById('page-marketing').classList.contains('active')) {
    showPage('marketing');
    setTimeout(() => { const el = document.getElementById(sectionId); if(el) el.scrollIntoView({behavior:'smooth'}); }, 100);
  } else {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({behavior:'smooth'});
  }
}

function openDocsPage() {
  toast('Docs portal — coming soon!', 'info');
}

// ===== SIDEBAR & TAB NAVIGATION =====
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

const tabTitles = {overview:'Overview',datasets:'Datasets',embeddings:'Embeddings',search:'Vector Search',playground:'API Playground',analytics:'Analytics',settings:'Settings'};

function switchDashTab(tab, el) {
  document.querySelectorAll('#sidebar .sidebar-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.dash-tab').forEach(t => t.style.display = 'none');
  const tabEl = document.getElementById('tab-' + tab);
  if (tabEl) tabEl.style.display = 'block';
  document.getElementById('topbarTitle').textContent = tabTitles[tab] || tab;
  if (tab === 'overview') initCharts();
  if (tab === 'analytics') setTimeout(initAnalyticsCharts, 50);
  if (tab === 'datasets') renderDatasetsTable();
  if (tab === 'embeddings') renderEmbeddingJobs();
  if (tab === 'settings') { renderApiKeysList(); }
}

// ===== TOAST =====
function toast(msg, type='info') {
  const container = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  const icons = {success:'✅',error:'❌',info:'ℹ️'};
  t.innerHTML = `<span style="font-size:16px;">${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; t.style.transition='opacity 0.3s'; setTimeout(()=>t.remove(),300); }, 3200);
}

// ===== AUTH VALIDATION =====
function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pw = document.getElementById('loginPw').value;
  const errEl = document.getElementById('loginError');
  errEl.style.display = 'none';
  if (!email || !pw) {
    errEl.textContent = 'Please fill all required fields.'; errEl.style.display='block'; return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = 'Enter a valid email address.'; errEl.style.display='block'; return;
  }
  errEl.style.display = 'none';
  toast('Signing in...', 'info');
  setTimeout(() => { toast('Welcome back!','success'); setTimeout(()=>showPage('dashboard'),600); }, 1000);
}

function handleSignup() {
  const first = document.getElementById('signupFirst').value.trim();
  const last = document.getElementById('signupLast').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pw = document.getElementById('signupPw').value;
  const errEl = document.getElementById('signupError');
  errEl.style.display = 'none';
  if (!first || !last || !email || !pw) {
    errEl.textContent = 'Please fill all required fields.'; errEl.style.display='block'; return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = 'Enter a valid email address.'; errEl.style.display='block'; return;
  }
  if (pw.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.'; errEl.style.display='block'; return;
  }
  errEl.style.display = 'none';
  toast('Creating your account...','info');
  setTimeout(() => {
    toast('Account created! Welcome to VectorVault','success');
    setTimeout(()=>showPage('dashboard'),600);
  }, 1000);
}

// ===== DATASETS =====
function renderDatasetsTable() {
  const ds = State.datasets;
  const tb = document.getElementById('datasetsTable');
  const emptyEl = document.getElementById('datasetsEmptyState');
  const tableCard = document.getElementById('datasetsTableCard');
  const subtitle = document.getElementById('datasetsSubtitle');
  if (!tb) return;

  if (ds.length === 0) {
    if (emptyEl) emptyEl.style.display = 'block';
    if (tableCard) tableCard.style.display = 'none';
    if (subtitle) subtitle.textContent = '0 datasets';
    return;
  }
  if (emptyEl) emptyEl.style.display = 'none';
  if (tableCard) tableCard.style.display = 'block';
  const totalActive = ds.filter(d=>d.status==='active').length;
  if (subtitle) subtitle.textContent = `${ds.length} datasets · ${totalActive} active`;

  tb.innerHTML = ds.map(d => `
    <tr>
      <td><div class="file-name"><span class="file-icon">${fileIcons[d.type]||'📄'}</span><div class="file-info"><div class="fn">${d.name}</div><div class="ft">${d.type}</div></div></div></td>
      <td>${d.size}</td>
      <td style="font-family:var(--mono);font-size:13px;">${d.vectors}</td>
      <td><span class="badge badge-${d.status}">${d.status.charAt(0).toUpperCase()+d.status.slice(1)}</span></td>
      <td style="color:var(--text2)">${d.date}</td>
      <td><div class="actions-cell">
        <button class="btn btn-sm btn-outline" onclick="viewDataset('${d.id}')">View</button>
        ${d.status==='failed'?`<button class="btn btn-sm btn-primary" onclick="retryDataset('${d.id}')">Retry</button>`:''}
        <button class="btn btn-sm btn-danger" onclick="deleteDataset('${d.id}')">Delete</button>
      </div></td>
    </tr>`).join('');
}

function viewDataset(id) {
  const d = State.datasets.find(x=>x.id===id);
  if (!d) return;
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
      <h3 style="font-family:var(--display);font-size:1.1rem;font-weight:800;">Dataset Details</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <div style="display:grid;gap:10px;">
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
        <span style="color:var(--text3);font-size:13px;">Name</span><span style="font-size:13px;font-weight:500;">${d.name}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
        <span style="color:var(--text3);font-size:13px;">Type</span><span style="font-size:13px;">${d.type}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
        <span style="color:var(--text3);font-size:13px;">Size</span><span style="font-size:13px;">${d.size}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
        <span style="color:var(--text3);font-size:13px;">Vectors</span><span style="font-size:13px;font-family:var(--mono);">${d.vectors}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
        <span style="color:var(--text3);font-size:13px;">Status</span><span class="badge badge-${d.status}">${d.status}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;">
        <span style="color:var(--text3);font-size:13px;">Created</span><span style="font-size:13px;">${d.date}</span>
      </div>
    </div>
    <div style="margin-top:1.25rem;display:flex;justify-content:flex-end;gap:8px;">
      <button class="btn btn-danger btn-sm" onclick="deleteDataset('${d.id}');closeModal()">Delete dataset</button>
      <button class="btn btn-primary btn-sm" onclick="closeModal()">Close</button>
    </div>`);
}

function retryDataset(id) {
  const ds = State.datasets;
  const idx = ds.findIndex(x=>x.id===id);
  if (idx<0) return;
  ds[idx].status = 'processing';
  State.datasets = ds;
  renderDatasetsTable();
  toast('Retrying dataset processing...','info');
  setTimeout(() => {
    const ds2 = State.datasets;
    const i2 = ds2.findIndex(x=>x.id===id);
    if (i2>=0) { ds2[i2].status='active'; ds2[i2].vectors='8,842'; State.datasets=ds2; renderDatasetsTable(); toast('Dataset processed successfully!','success'); }
  }, 3000);
}

function deleteDataset(id) {
  const ds = State.datasets.filter(x=>x.id!==id);
  State.datasets = ds;
  renderDatasetsTable();
  toast('Dataset deleted','error');
}

function openDatasetModal() {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
      <h3 style="font-family:var(--display);font-size:1.2rem;font-weight:800;">Create Dataset</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <div class="form-group">
      <label class="form-label">Dataset name *</label>
      <input class="form-input" id="dsName" placeholder="e.g. my-knowledge-base">
    </div>
    <div class="form-group">
      <label class="form-label">File type</label>
      <select class="form-input" id="dsType">
        <option value="JSON">JSON</option>
        <option value="CSV">CSV</option>
        <option value="PDF">PDF</option>
        <option value="MD">Markdown</option>
        <option value="DOCX">DOCX</option>
        <option value="TXT">TXT</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Estimated size</label>
      <input class="form-input" id="dsSize" placeholder="e.g. 250 MB">
    </div>
    <div id="dsModalError" style="display:none;background:rgba(255,77,106,0.1);border:1px solid rgba(255,77,106,0.3);border-radius:var(--radius-sm);padding:10px 14px;font-size:13px;color:var(--danger);margin-bottom:1rem;"></div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:1.25rem;">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitDataset()">Create dataset →</button>
    </div>`);
}

function submitDataset() {
  const name = document.getElementById('dsName').value.trim();
  const type = document.getElementById('dsType').value;
  const size = document.getElementById('dsSize').value.trim() || 'Unknown';
  const errEl = document.getElementById('dsModalError');
  if (!name) { errEl.textContent='Dataset name is required.'; errEl.style.display='block'; return; }
  const ds = State.datasets;
  const newDs = {
    id: 'ds_'+Date.now(),
    name: name.includes('.') ? name : name+'.'+type.toLowerCase(),
    type, size, vectors: '—',
    status: 'processing',
    date: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  };
  ds.unshift(newDs);
  State.datasets = ds;
  closeModal();
  renderDatasetsTable();
  toast('Dataset created! Processing...','success');
  // Simulate processing completing
  setTimeout(() => {
    const ds2 = State.datasets;
    const idx = ds2.findIndex(x=>x.id===newDs.id);
    if (idx>=0) {
      ds2[idx].status = 'active';
      ds2[idx].vectors = (Math.floor(Math.random()*200000+5000)).toLocaleString();
      State.datasets = ds2;
      renderDatasetsTable();
      toast(`"${newDs.name}" processed successfully!`,'success');
    }
  }, 4000);
}

// ===== EMBEDDINGS =====
function renderEmbeddingJobs() {
  const container = document.getElementById('embeddingJobs');
  if (!container) return;
  const jobs = State.jobs;
  if (jobs.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:4rem 2rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);"><div style="font-size:48px;margin-bottom:1rem;">🧠</div><h3 style="font-size:1.1rem;font-weight:600;margin-bottom:0.5rem;">No embedding jobs yet</h3><p style="color:var(--text3);font-size:14px;margin-bottom:1.5rem;">Create a job to generate embeddings from your datasets.</p><button class="btn btn-primary" onclick="openEmbeddingModal()">+ Create first job</button></div>';
    return;
  }
  const running = jobs.filter(j=>j.status==='processing').length;
  const done = jobs.filter(j=>j.status==='complete').length;
  // update subtitle
  const sub = document.querySelector('#tab-embeddings p');
  if (sub) sub.textContent = `${running} running · ${done} complete`;

  container.innerHTML = jobs.map(j => `
    <div class="embed-job" id="job-${j.id}">
      <div class="embed-job-header">
        <div class="embed-job-icon" style="background:rgba(124,92,255,0.1);">🧠</div>
        <div class="embed-job-info">
          <div class="embed-job-name">${j.dataset} · ${j.model}</div>
          <div class="embed-job-meta">Vectors: ${j.vectors} · Time: ${j.time}</div>
        </div>
        <div class="embed-job-status">
          <span class="badge badge-${j.status}">${j.status.charAt(0).toUpperCase()+j.status.slice(1)}</span>
          ${j.status==='failed'?`<button class="btn btn-sm btn-primary" onclick="retryJob('${j.id}')">Retry</button>`:''}
          ${j.status==='complete'?`<button class="btn btn-sm btn-danger" onclick="deleteJob('${j.id}')">Remove</button>`:''}
        </div>
      </div>
      ${j.status!=='complete'?`<div class="progress-bar"><div class="progress-fill" id="pf-${j.id}" style="width:${j.progress}%;background:${j.status==='failed'?'var(--danger)':j.progress>80?'var(--success)':'var(--primary)'}"></div></div><div style="font-size:11px;color:var(--text3);margin-top:4px;" id="pp-${j.id}">${j.progress}% complete</div>`:''}
    </div>`).join('');
}

function retryJob(id) {
  const jobs = State.jobs;
  const idx = jobs.findIndex(x=>x.id===id);
  if (idx<0) return;
  jobs[idx].status='processing'; jobs[idx].progress=0; jobs[idx].time='Running...';
  State.jobs = jobs;
  renderEmbeddingJobs();
  simulateJobProgress(id);
}

function deleteJob(id) {
  State.jobs = State.jobs.filter(x=>x.id!==id);
  renderEmbeddingJobs();
  toast('Job removed','info');
}

function openEmbeddingModal() {
  const ds = State.datasets.filter(d=>d.status==='active');
  const dsOptions = ds.length > 0
    ? ds.map(d=>`<option value="${d.name}">${d.name}</option>`).join('')
    : '<option value="docs-v3">docs-v3 (default)</option>';
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
      <h3 style="font-family:var(--display);font-size:1.2rem;font-weight:800;">New Embedding Job</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <div class="form-group">
      <label class="form-label">Dataset *</label>
      <select class="form-input" id="embDataset">${dsOptions}</select>
    </div>
    <div class="form-group">
      <label class="form-label">Embedding model *</label>
      <select class="form-input" id="embModel">
        <option value="OpenAI ada-002">OpenAI ada-002 (1536d)</option>
        <option value="text-embedding-3-small">text-embedding-3-small (1536d)</option>
        <option value="text-embedding-3-large">text-embedding-3-large (3072d)</option>
        <option value="Cohere embed-v3">Cohere embed-v3 (1024d)</option>
        <option value="Cohere embed-multilingual-v3">Cohere Multilingual v3</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Chunk size (tokens)</label>
      <select class="form-input" id="embChunk">
        <option value="256">256 tokens</option>
        <option value="512" selected>512 tokens (recommended)</option>
        <option value="1024">1024 tokens</option>
      </select>
    </div>
    <div id="embModalError" style="display:none;background:rgba(255,77,106,0.1);border:1px solid rgba(255,77,106,0.3);border-radius:var(--radius-sm);padding:10px 14px;font-size:13px;color:var(--danger);margin-bottom:1rem;"></div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:1.25rem;">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitEmbeddingJob()">Start job →</button>
    </div>`);
}

function submitEmbeddingJob() {
  const dataset = document.getElementById('embDataset').value;
  const model = document.getElementById('embModel').value;
  const errEl = document.getElementById('embModalError');
  if (!dataset || !model) { errEl.textContent='Please select a dataset and model.'; errEl.style.display='block'; return; }
  const newJob = {
    id: 'j_'+Date.now(),
    dataset, model, status: 'processing',
    vectors: '0', time: 'Running...', progress: 0
  };
  const jobs = State.jobs;
  jobs.unshift(newJob);
  State.jobs = jobs;
  closeModal();
  renderEmbeddingJobs();
  toast(`Embedding job started for "${dataset}"`, 'success');
  simulateJobProgress(newJob.id);
}

function simulateJobProgress(jobId) {
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random()*8+3);
    if (progress >= 100) progress = 100;
    const jobs = State.jobs;
    const idx = jobs.findIndex(j=>j.id===jobId);
    if (idx<0) { clearInterval(interval); return; }
    jobs[idx].progress = progress;
    jobs[idx].vectors = Math.floor(progress * 4821).toLocaleString();
    if (progress >= 100) {
      jobs[idx].status = 'complete';
      jobs[idx].time = Math.floor(Math.random()*4+1)+'m '+Math.floor(Math.random()*59+1)+'s';
      State.jobs = jobs;
      clearInterval(interval);
      renderEmbeddingJobs();
      toast(`Embedding job complete! ${jobs[idx].vectors} vectors indexed`, 'success');
      return;
    }
    State.jobs = jobs;
    const pf = document.getElementById('pf-'+jobId);
    const pp = document.getElementById('pp-'+jobId);
    if (pf) { pf.style.width=progress+'%'; pf.style.background=progress>80?'var(--success)':'var(--primary)'; }
    if (pp) pp.textContent = progress+'% complete';
    const metaEl = document.querySelector(`#job-${jobId} .embed-job-meta`);
    if (metaEl) metaEl.textContent = `Vectors: ${jobs[idx].vectors} · Time: Running...`;
  }, 500);
}

// ===== API KEYS =====
function renderApiKeysList() {
  const container = document.getElementById('apiKeysList');
  if (!container) return;
  const keys = State.apiKeys;
  if (keys.length === 0) {
    container.innerHTML = '<p style="color:var(--text3);font-size:13px;padding:10px 0;">No API keys yet. Generate one to get started.</p>';
    return;
  }
  container.innerHTML = keys.map(k => `
    <div class="api-key-row" id="key-${k.id}">
      <div class="api-key-name">${k.name}</div>
      <div class="api-key-val">${k.key.substring(0,20)}...</div>
      <div class="api-key-created">${k.created}</div>
      <button class="btn btn-outline btn-sm" onclick="copyApiKey('${k.id}')">Copy</button>
      <button class="btn btn-danger btn-sm" onclick="deleteApiKey('${k.id}')">Revoke</button>
    </div>`).join('');
}

function copyApiKey(id) {
  const key = State.apiKeys.find(k=>k.id===id);
  if (!key) return;
  navigator.clipboard.writeText(key.key).then(()=>toast('API key copied to clipboard!','success')).catch(()=>toast('Key: '+key.key,'info'));
}

function deleteApiKey(id) {
  State.apiKeys = State.apiKeys.filter(k=>k.id!==id);
  renderApiKeysList();
  toast('API key revoked','error');
}

function openApiKeyModal() {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
      <h3 style="font-family:var(--display);font-size:1.2rem;font-weight:800;">Generate API Key</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <div class="form-group">
      <label class="form-label">Key name *</label>
      <input class="form-input" id="keyName" placeholder="e.g. Production, Staging, Local Dev">
    </div>
    <div class="form-group">
      <label class="form-label">Environment</label>
      <select class="form-input" id="keyEnv">
        <option value="live">Production (vv_live_)</option>
        <option value="test">Test / Staging (vv_test_)</option>
      </select>
    </div>
    <div id="keyModalError" style="display:none;background:rgba(255,77,106,0.1);border:1px solid rgba(255,77,106,0.3);border-radius:var(--radius-sm);padding:10px 14px;font-size:13px;color:var(--danger);margin-bottom:1rem;"></div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:1.25rem;">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitApiKey()">Generate key →</button>
    </div>`);
}

function generateKeyString(env) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let key = `vv_${env}_sk_`;
  for (let i=0;i<16;i++) key += chars[Math.floor(Math.random()*chars.length)];
  return key;
}

function submitApiKey() {
  const name = document.getElementById('keyName').value.trim();
  const env = document.getElementById('keyEnv').value;
  const errEl = document.getElementById('keyModalError');
  if (!name) { errEl.textContent='Key name is required.'; errEl.style.display='block'; return; }
  const newKey = {
    id: 'k_'+Date.now(),
    name,
    key: generateKeyString(env),
    created: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  };
  const keys = State.apiKeys;
  keys.push(newKey);
  State.apiKeys = keys;
  closeModal();
  renderApiKeysList();
  toast(`API key "${name}" generated!`, 'success');
  // Switch to show key immediately
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
      <h3 style="font-family:var(--display);font-size:1.2rem;font-weight:800;">✅ Key Generated</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <p style="font-size:14px;color:var(--text2);margin-bottom:1rem;">Save this key — it won't be shown again in full.</p>
    <div style="background:var(--bg);border:1px solid var(--primary-border);border-radius:var(--radius-sm);padding:12px 14px;font-family:var(--mono);font-size:13px;color:var(--cyan);word-break:break-all;margin-bottom:1.25rem;">${newKey.key}</div>
    <div style="display:flex;justify-content:flex-end;gap:8px;">
      <button class="btn btn-outline" onclick="navigator.clipboard.writeText('${newKey.key}').then(()=>toast('Copied!','success'));closeModal()">Copy key</button>
      <button class="btn btn-primary" onclick="closeModal()">Done</button>
    </div>`);
}

// ===== CHARTS =====
let chartsInit = false;
let queryChart, analyticsLine, datasetBarChart2;

function initCharts() {
  if (chartsInit) return;
  chartsInit = true;
  const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const data = [41200, 52800, 48300, 71200, 83400, 62100, 94300];
  const ctx = document.getElementById('queriesChart');
  if (!ctx) return;
  queryChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data, borderColor: '#7C5CFF', backgroundColor: 'rgba(124,92,255,0.08)',
        fill: true, tension: 0.4, pointBackgroundColor: '#7C5CFF', pointRadius: 4, borderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#4A5568', font: { size: 12 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#4A5568', font: { size: 12 }, callback: v => (v/1000).toFixed(0)+'K' } }
      }
    }
  });
}

function initAnalyticsCharts() {
  const labels30 = Array.from({length:30},(_,i)=>{ const d=new Date(2025,3,i+1); return d.getDate()+'/'+(d.getMonth()+1); });
  const queryData = labels30.map(() => Math.floor(50000 + Math.random()*100000));
  const actxLine = document.getElementById('analyticsLineChart');
  if (!actxLine || actxLine._chartInited) return;
  actxLine._chartInited = true;
  new Chart(actxLine, {
    type: 'line',
    data: { labels: labels30, datasets: [{ data: queryData, borderColor: '#00E5FF', backgroundColor: 'rgba(0,229,255,0.05)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 0 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#4A5568', maxTicksLimit: 8, font:{size:11} } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#4A5568', font:{size:11}, callback: v=>(v/1000).toFixed(0)+'K' } } } }
  });
  const bctx = document.getElementById('datasetBarChart');
  if (!bctx || bctx._chartInited) return;
  bctx._chartInited = true;
  new Chart(bctx, {
    type: 'bar',
    data: { labels: ['docs-v3','products','support','blog','legal','hr-policy'], datasets: [{ data: [1200000,890000,540000,320000,210000,180000], backgroundColor: ['#7C5CFF','#00E5FF','#10D9A0','#F59E0B','#FF4D6A','#8892A4'], borderRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { color: '#4A5568', font:{size:11} } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#4A5568', font:{size:11}, callback: v=>(v/1000).toFixed(0)+'K' } } } }
  });
}

function setChartTab(el, range) {
  document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  if (!queryChart) return;
  queryChart.data.datasets[0].data = Array.from({length:7}, () => Math.floor(30000+Math.random()*80000));
  queryChart.update();
}

// ===== VECTOR SEARCH =====
const sampleResults = [
  { score: 98, title: 'RAG Architecture Overview', chunk: 'Retrieval-Augmented Generation (RAG) is a technique that enhances LLM outputs by retrieving relevant context from a knowledge base before generating a response...', source: 'docs-v3', model: 'ada-002' },
  { score: 96, title: 'Vector Database Fundamentals', chunk: 'Vector databases store high-dimensional numerical representations (embeddings) of data and enable fast similarity search using algorithms like HNSW and IVF...', source: 'ai-handbook', model: 'ada-002' },
  { score: 91, title: 'Chunking Strategies for RAG', chunk: 'Effective chunking is crucial for RAG performance. Strategies include fixed-size, semantic, recursive, and document-structure-aware chunking...', source: 'docs-v3', model: 'ada-002' },
  { score: 87, title: 'Embedding Model Comparison', chunk: 'OpenAI text-embedding-3-large achieves the best MTEB benchmark scores while text-embedding-3-small offers an excellent cost/performance trade-off...', source: 'research', model: 'ada-002' },
  { score: 84, title: 'Hybrid Search with BM25', chunk: 'Combining dense vector search with sparse BM25 retrieval significantly improves recall for keyword-heavy queries while maintaining semantic understanding...', source: 'support-faq', model: 'ada-002' },
];

function runSearch() {
  const q = document.getElementById('vectorSearchInput').value;
  const container = document.getElementById('searchResults');
  if (!q.trim()) { toast('Please enter a search query','error'); return; }
  container.innerHTML = '<div style="padding:2rem;text-align:center;color:var(--text3);">🔍 Searching vectors...</div>';
  setTimeout(() => {
    container.innerHTML = `<div style="font-size:13px;color:var(--text3);margin-bottom:10px;">Found ${sampleResults.length} results · 18ms</div>` +
      sampleResults.map(r => `
        <div class="result-item">
          <div class="result-score">
            <div style="width:52px;height:52px;border-radius:50%;border:2px solid var(--primary);display:flex;align-items:center;justify-content:center;flex-direction:column;">
              <div class="score-val">${r.score}%</div>
            </div>
          </div>
          <div class="result-info">
            <div class="result-title">${r.title}</div>
            <div class="result-chunk">${r.chunk}</div>
            <div class="result-meta">
              <span class="meta-tag">source: ${r.source}</span>
              <span class="meta-tag">model: ${r.model}</span>
              <span class="meta-tag">score: 0.${r.score}7</span>
            </div>
          </div>
        </div>`).join('');
    toast(`${sampleResults.length} results found in 18ms`, 'success');
  }, 600);
}

function toggleFilter(el) { el.classList.toggle('active'); }

// ===== PLAYGROUND =====
const snippets = {
  upsert: `<span class="kw">await</span> client.<span class="fn">upsert</span>({
  index: <span class="str">'docs-v3'</span>,
  vectors: [{ id: <span class="str">'chunk_001'</span>, values: [<span class="num">0.1</span>, <span class="num">0.2</span>, ...], metadata: { source: <span class="str">'manual.pdf'</span>, page: <span class="num">1</span> } }]
});`,
  delete: `<span class="kw">await</span> client.<span class="fn">deleteIndex</span>({ index: <span class="str">'old-docs'</span>, confirm: <span class="kw">true</span> });`,
  embed: `<span class="kw">const</span> <span class="obj">embedding</span> = <span class="kw">await</span> client.<span class="fn">embed</span>({
  model: <span class="str">'text-embedding-3-large'</span>,
  input: <span class="str">'Your text here'</span>
});
console.<span class="fn">log</span>(embedding.<span class="obj">values</span>); <span class="cm">// [0.021, -0.034, ...]</span>`,
  stats: `<span class="kw">const</span> <span class="obj">stats</span> = <span class="kw">await</span> client.<span class="fn">indexStats</span>({ index: <span class="str">'docs-v3'</span> });
<span class="cm">// { totalVectors: 482391, dimensions: 1536 }</span>`
};

function loadSnippet(name) {
  const el = document.getElementById('codeEditor');
  if (el && snippets[name]) { el.innerHTML = snippets[name]; toast('Snippet loaded','info'); }
}
function copyCode() {
  const code = document.getElementById('codeEditor').innerText;
  navigator.clipboard.writeText(code).then(()=>toast('Copied to clipboard!','success')).catch(()=>toast('Copy failed — try manually','error'));
}
function runPlayground() {
  document.getElementById('apiStatus').textContent = 'Running...';
  document.getElementById('apiResponse').textContent = 'Executing query...';
  setTimeout(() => {
    document.getElementById('apiStatus').textContent = '200 OK · 18ms';
    document.getElementById('apiResponse').textContent = `{
  "index": "docs-v3",
  "query": "Explain RAG architecture",
  "latency_ms": 18,
  "matches": [
    { "id": "chunk_a7f2d", "score": 0.9847, "metadata": { "source": "rag-guide.pdf", "page": 3 }, "text": "RAG combines retrieval with generation..." }
  ],
  "total": 5,
  "request_id": "req_${(Math.random().toString(36).substr(2,9))}"
}`;
    toast('Query executed in 18ms','success');
  }, 800);
}

// ===== SETTINGS =====
function switchSettings(el, panel) {
  document.querySelectorAll('.settings-nav-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.settings-panel').forEach(p => p.style.display = 'none');
  const panelEl = document.getElementById('settings-' + panel);
  if (panelEl) panelEl.style.display = 'block';
  if (panel === 'apikeys') renderApiKeysList();
}

// ===== KEYBOARD SHORTCUT (ESC closes modal) =====
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
});

// ===== INIT =====
showPage('marketing');
