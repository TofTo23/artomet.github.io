const przycisk = document.querySelector('.menu-przycisk');
const menu = document.getElementById('menu');
const jezyk = document.querySelector('.jezyk');
const motyw = document.querySelector('.motyw');

function ustaw(otwarte) {
  menu.classList.toggle('otwarte', otwarte);
  przycisk.setAttribute('aria-expanded', otwarte);
}

przycisk.addEventListener('click', () => ustaw(!menu.classList.contains('otwarte')));
jezyk.addEventListener('toggle', () => { if (jezyk.open) ustaw(false); });
document.addEventListener('click', (e) => {
  if (!e.target.closest('.naglowek')) ustaw(false);
  if (!e.target.closest('.jezyk')) jezyk.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (jezyk.open) {
    jezyk.open = false;
    jezyk.querySelector('summary').focus();
  } else if (menu.classList.contains('otwarte')) {
    ustaw(false);
    przycisk.focus();
  }
});

// Zapisany motyw włącza krótki skrypt w <head>, zanim strona się pokaże. Tu jest tylko przełącznik.
const html = document.documentElement;
motyw.setAttribute('aria-pressed', html.dataset.motyw === 'ciemny');
motyw.addEventListener('click', () => {
  const ciemny = html.dataset.motyw !== 'ciemny';
  if (ciemny) html.dataset.motyw = 'ciemny';
  else delete html.dataset.motyw;
  motyw.setAttribute('aria-pressed', ciemny);
  localStorage.setItem('artomet-motyw', ciemny ? 'ciemny' : 'jasny');
});
