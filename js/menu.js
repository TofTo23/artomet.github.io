const przycisk = document.querySelector('.menu-przycisk');
const menu = document.getElementById('menu');

function ustaw(otwarte) {
  menu.classList.toggle('otwarte', otwarte);
  przycisk.setAttribute('aria-expanded', otwarte);
}

przycisk.addEventListener('click', () => ustaw(!menu.classList.contains('otwarte')));
document.addEventListener('click', (e) => {
  if (!e.target.closest('.naglowek')) ustaw(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !menu.classList.contains('otwarte')) return;
  ustaw(false);
  przycisk.focus();
});
