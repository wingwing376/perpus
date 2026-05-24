const form = document.getElementById("loginForm");
const message = document.getElementById("message");
const signupLink = document.getElementById("signupLink");
const signupModal = document.getElementById("signupModal");
const signupForm = document.getElementById("signupForm");
const cancelSignup = document.getElementById("cancelSignup");
const signupMessage = document.getElementById("signupMessage");

function loadUsers() {
  const raw = localStorage.getItem('users');
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Users JSON tidak valid', err);
      return [];
    }
  }
  // Inisialisasi dengan user default
  const defaultUsers = [
    { email: 'admin@example.com', password: '123456' }
  ];
  localStorage.setItem('users', JSON.stringify(defaultUsers));
  return defaultUsers;
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

// Buka modal signup
signupLink.addEventListener('click', (e) => {
  e.preventDefault();
  signupModal.style.display = 'flex';
  signupMessage.textContent = '';
  signupForm.reset();
});

// Tutup modal signup
cancelSignup.addEventListener('click', () => {
  signupModal.style.display = 'none';
  signupMessage.textContent = '';
  signupForm.reset();
});

// Tutup modal jika klik di luar modal
signupModal.addEventListener('click', (e) => {
  if (e.target === signupModal) {
    signupModal.style.display = 'none';
    signupMessage.textContent = '';
  }
});

// Handle form signup
signupForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirm = document.getElementById('signupConfirm').value;

  signupMessage.textContent = '';
  signupMessage.className = 'message';

  if (!email || !password || !confirm) {
    signupMessage.textContent = 'Semua field harus diisi.';
    signupMessage.classList.add('error');
    return;
  }

  if (!validateEmail(email)) {
    signupMessage.textContent = 'Format email tidak valid.';
    signupMessage.classList.add('error');
    return;
  }

  if (password !== confirm) {
    signupMessage.textContent = 'Kata sandi tidak cocok.';
    signupMessage.classList.add('error');
    return;
  }

  if (password.length < 6) {
    signupMessage.textContent = 'Kata sandi minimal 6 karakter.';
    signupMessage.classList.add('error');
    return;
  }

  // Cek apakah email sudah terdaftar
  const users = loadUsers();
  if (users.some(u => u.email === email)) {
    signupMessage.textContent = 'Email sudah terdaftar. Gunakan email lain.';
    signupMessage.classList.add('error');
    return;
  }

  // Tambah user baru
  users.push({ email, password });
  saveUsers(users);

  signupMessage.textContent = 'Akun berhasil dibuat! Mengalihkan ke login...';
  signupMessage.classList.add('success');

  setTimeout(() => {
    signupModal.style.display = 'none';
    document.getElementById('email').value = email;
    document.getElementById('password').value = '';
    document.getElementById('signupEmail').value = '';
    document.getElementById('signupPassword').value = '';
    document.getElementById('signupConfirm').value = '';
    signupMessage.textContent = '';
  }, 1500);
});

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = form.email.value.trim();
  const password = form.password.value;

  message.textContent = "";
  message.className = "message";

  if (!email || !password) {
    message.textContent = "Email dan kata sandi harus diisi.";
    message.classList.add("error");
    return;
  }

  if (!validateEmail(email)) {
    message.textContent = "Format email tidak valid.";
    message.classList.add("error");
    return;
  }

  // Contoh validasi sederhana: ganti dengan logika backend sebenarnya.
  const users = loadUsers();
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    message.textContent = "Login berhasil! Mengalihkan...";
    message.classList.add("success");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } else {
    message.textContent = "Email atau kata sandi salah.";
    message.classList.add("error");
  }
});

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
