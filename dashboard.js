document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.nav button[data-target]');
  const sections = document.querySelectorAll('.section');

  if (tabs.length) {
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.target;
      sections.forEach(s => s.classList.toggle('active', s.id === target));
    }));
  }

  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'dashboard.html')) {
      link.classList.add('active');
    }
  });

  const catalogGrid = document.getElementById('catalogGrid');
  // catalog state persisted in localStorage for demo
  let sampleCatalog = [];
  function loadCatalog() {
    const raw = localStorage.getItem('catalogData');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (err) {
        console.warn('catalogData JSON tidak valid, mengatur ulang data katalog.', err);
      }
    }
    const initial = [
      { id: 1, title: 'Pemrograman JavaScript', author: 'John Doe', category: 'Teknologi', borrowed: false },
      { id: 2, title: 'HTML & CSS untuk Pemula', author: 'Jane Smith', category: 'Web', borrowed: false },
      { id: 3, title: 'Algoritma dan Struktur Data', author: 'Budi', category: 'Ilmu Komputer', borrowed: false },
      { id: 4, title: 'Desain Antarmuka Modern', author: 'Siti', category: 'Desain', borrowed: false },
      { id: 5, title: 'Basis Data untuk Semua', author: 'Andi', category: 'Database', borrowed: false },
      { id: 6, title: 'Manajemen Proyek Agile', author: 'Rina', category: 'Manajemen', borrowed: false }
    ];
    localStorage.setItem('catalogData', JSON.stringify(initial));
    return initial;
  }
  function saveCatalog() { localStorage.setItem('catalogData', JSON.stringify(sampleCatalog)); }

  sampleCatalog = loadCatalog();
  let activeQuery = '';
  const totalBooksEl = document.getElementById('totalBooks');
  const borrowedCountEl = document.getElementById('borrowedCount');
  const availableCountEl = document.getElementById('availableCount');

  function renderStats() {
    if (!totalBooksEl || !borrowedCountEl || !availableCountEl) return;
    const total = sampleCatalog.length;
    const borrowed = sampleCatalog.filter(item => item.borrowed).length;
    const available = total - borrowed;
    totalBooksEl.textContent = total;
    borrowedCountEl.textContent = borrowed;
    availableCountEl.textContent = available;
  }


  function renderCatalog() {
    if (!catalogGrid) return;
    const list = sampleCatalog.filter(it => {
      if (!activeQuery) return true;
      const q = activeQuery.toLowerCase();
      return it.title.toLowerCase().includes(q) || it.author.toLowerCase().includes(q) || it.category.toLowerCase().includes(q);
    });

    if (!list.length) {
      catalogGrid.innerHTML = '<div style="color:#cfe8ff;">Tidak ada hasil untuk pencarian.</div>';
      renderStats();
      return;
    }

    catalogGrid.innerHTML = list.map(item => `
      <div class="card" data-id="${item.id}">
        <h3>${item.title}</h3>
        <p>${item.author}</p>
        <div style="display:flex;gap:8px;align-items:center">
          ${item.borrowed ? `<button data-id="${item.id}" class="returnBtn">Kembalikan</button>` : `<button data-id="${item.id}" class="borrowBtn">Pinjam</button>`}
          ${item.borrowed? '<span class="borrowed-badge">Sedang dipinjam</span>' : ''}
        </div>
      </div>
    `).join('');

    catalogGrid.querySelectorAll('.borrowBtn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        const book = sampleCatalog.find(i => i.id == id);
        openConfirmModal(book, 'pinjam');
      });
    });

    catalogGrid.querySelectorAll('.returnBtn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        const book = sampleCatalog.find(i => i.id == id);
        openConfirmModal(book, 'kembali');
      });
    });

    renderStats();
  }

  const historyList = document.getElementById('historyList');
  function loadHistory() { return JSON.parse(localStorage.getItem('borrowHistory') || '[]'); }
  function saveHistory(h) { localStorage.setItem('borrowHistory', JSON.stringify(h)); }

  function addToHistory(item, action = 'pinjam') {
    const h = loadHistory();
    h.unshift({ id: item.id, title: item.title, author: item.author, date: new Date().toLocaleString(), action });
    saveHistory(h);
    if (historyList) renderHistory();
  }

  function renderHistory() {
    const h = loadHistory();
    if (!h.length) { historyList.innerHTML = '<li>Tidak ada riwayat peminjaman.</li>'; return; }
    historyList.innerHTML = h.map(it => `<li><strong>${it.title}</strong> — ${it.author} <em>(${it.action})</em><br><small>${it.date}</small></li>`).join('');
  }

  // Search handling
  const searchInput = document.getElementById('searchInput');
  const clearSearch = document.getElementById('clearSearch');
  if (searchInput && clearSearch) {
    searchInput.addEventListener('input', () => {
      activeQuery = searchInput.value.trim();
      renderCatalog();
    });
    clearSearch.addEventListener('click', () => { searchInput.value=''; activeQuery=''; renderCatalog(); });
  }

  // Borrow modal
  const borrowModal = document.getElementById('borrowModal');
  const modalTitle = borrowModal ? borrowModal.querySelector('#modalTitle') : null;
  const modalBody = borrowModal ? borrowModal.querySelector('#modalBody') : null;
  const modalCancel = borrowModal ? borrowModal.querySelector('#modalCancel') : null;
  const modalConfirm = borrowModal ? borrowModal.querySelector('#modalConfirm') : null;
  let currentBook = null;

  function openBorrowModal(book) {
    openConfirmModal(book, 'pinjam');
  }
  function closeConfirmModal(){
    if (borrowModal) borrowModal.setAttribute('aria-hidden','true');
    currentBook = null;
    currentAction = null;
  }

  if (modalCancel) {
    modalCancel.addEventListener('click', () => closeConfirmModal());
  }

  // modal action handling
  let currentAction = null;
  function openConfirmModal(book, action) {
    currentBook = book;
    currentAction = action; // 'pinjam' or 'kembali'
    if (!book) return;
    if (action === 'pinjam') {
      if (modalTitle) modalTitle.textContent = 'Pinjam: ' + book.title;
      if (modalBody) modalBody.textContent = `Penulis: ${book.author}\n\nTekan Konfirmasi untuk menyelesaikan peminjaman.`;
      if (modalConfirm) modalConfirm.textContent = 'Konfirmasi';
    } else {
      if (modalTitle) modalTitle.textContent = 'Kembalikan: ' + book.title;
      if (modalBody) modalBody.textContent = `Penulis: ${book.author}\n\nTekan Konfirmasi untuk mengonfirmasi pengembalian.`;
      if (modalConfirm) modalConfirm.textContent = 'Kembalikan';
    }
    if (borrowModal) borrowModal.setAttribute('aria-hidden','false');
  }

  if (modalConfirm) {
    modalConfirm.addEventListener('click', () => {
      if (!currentBook || !currentAction) return closeConfirmModal();
      const idx = sampleCatalog.findIndex(i => i.id == currentBook.id);
      if (idx >= 0) {
        if (currentAction === 'pinjam') {
          sampleCatalog[idx].borrowed = true;
          addToHistory(sampleCatalog[idx], 'pinjam');
        } else if (currentAction === 'kembali') {
          sampleCatalog[idx].borrowed = false;
          addToHistory(sampleCatalog[idx], 'kembali');
        }
        saveCatalog();
        renderCatalog();
      }
      closeConfirmModal();
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      // untuk demo, kita tidak hapus data historis secara otomatis; jika ingin bersihkan, uncomment baris berikut
      // localStorage.removeItem('borrowHistory');
      window.location.href = 'index.html';
    });
  }

  // clear history button
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      if (!confirm('Hapus semua riwayat peminjaman?')) return;
      localStorage.removeItem('borrowHistory');
      renderHistory();
    });
  }

  renderStats();
  if (catalogGrid) renderCatalog();
  if (historyList) renderHistory();
});
