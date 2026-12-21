const toast = document.getElementById('toast');
let toastTimer;
function notify(message){
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('show'),2400);
}
const search = document.getElementById('fileSearch');
const category = document.getElementById('categoryFilter');
function filterFiles(){
  const q = search.value.toLowerCase().trim();
  document.querySelectorAll('.file-card').forEach(card=>{
    const matchesText = card.dataset.search.includes(q) || card.textContent.toLowerCase().includes(q);
    const matchesCategory = category.value === 'all' || card.dataset.category === category.value;
    card.style.display = matchesText && matchesCategory ? '' : 'none';
  });
}
search.addEventListener('input', filterFiles);
category.addEventListener('change', filterFiles);

document.querySelectorAll('.social-card').forEach(card=>{
  card.addEventListener('click',event=>{
    if(card.getAttribute('href') === '#'){
      event.preventDefault();
      notify('Tambahkan link akun sosial mediamu di index.html.');
    }
  });
});
document.querySelectorAll('.download-btn.disabled').forEach(link=>{
  link.addEventListener('click',event=>{
    event.preventDefault();
    notify('Tambahkan URL file unduhanmu di index.html.');
  });
});
document.getElementById('donateBtn').addEventListener('click',event=>{
  if(event.currentTarget.getAttribute('href') === '#'){
    event.preventDefault();
    notify('Tambahkan link donasi pilihanmu di index.html.');
  }
});
document.getElementById('menuBtn').addEventListener('click',()=>notify('Gunakan menu bagian bawah halaman untuk menjelajah.'));
