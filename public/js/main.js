// Tombol contoh perintah
document.querySelectorAll('[data-fill]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('command').value = btn.dataset.fill;
  });
});

// Konfirmasi sebelum menghapus
document.querySelectorAll('form[data-confirm]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    if (!window.confirm(form.dataset.confirm)) e.preventDefault();
  });
});

// Tanda proses saat menunggu AI
document.querySelectorAll('form[data-loading]').forEach((form) => {
  form.addEventListener('submit', () => {
    const btn = form.querySelector('button:not([type=button])');
    btn.disabled = true;
    btn.textContent = 'Menghitung...';
  });
});

// Ganti ke kombinasi terbaik berikutnya
const options = document.querySelectorAll('[data-option]');
let shown = 0;
document.getElementById('next-option')?.addEventListener('click', () => {
  options[shown].hidden = true;
  shown = (shown + 1) % options.length;
  options[shown].hidden = false;
});
