const shots = [...document.querySelectorAll('.shot')];
const modal = document.querySelector('#lightbox');
const preview = modal.querySelector('img');
const caption = modal.querySelector('figcaption');
let current = 0;
let trigger;

function showShot(index) {
  current = (index + shots.length) % shots.length;
  const source = shots[current].querySelector('img');
  preview.src = source.src;
  preview.alt = source.alt;
  caption.textContent = shots[current].querySelector('span').childNodes[0].textContent.trim();
}
for (const shot of shots) {
  shot.addEventListener('click', () => {
    trigger = shot;
    showShot(Number(shot.dataset.index));
    modal.showModal();
  });
}
modal.querySelector('[data-prev]').addEventListener('click', () => showShot(current - 1));
modal.querySelector('[data-next]').addEventListener('click', () => showShot(current + 1));
modal.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showShot(current - 1);
  if (event.key === 'ArrowRight') showShot(current + 1);
});
modal.addEventListener('click', (event) => {
  if (event.target === modal) modal.close();
});
modal.addEventListener('close', () => trigger?.focus());

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.body.classList.add('observer');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('.section').forEach(section => observer.observe(section));
}

const gameLinks = [...document.querySelectorAll('[data-game-download]')];
const downloadStatus = document.querySelector('#download-status');
const expectedBytes = [20000000, 20087146];
let downloadBusy = false;
let preparedGame;

async function downloadGame(event) {
  event.preventDefault();
  if (downloadBusy) return;
  if (location.protocol === 'file:') {
    document.querySelector('#download').scrollIntoView();
    downloadStatus.hidden = false;
    downloadStatus.textContent = 'Для загрузки игры открой сайт через GitHub Pages.';
    return;
  }
  downloadBusy = true;
  downloadStatus.hidden = false;
  downloadStatus.textContent = 'Подготавливаем архив…';
  for (const link of gameLinks) link.setAttribute('aria-busy', 'true');
  try {
    if (!preparedGame) {
      const parts = await Promise.all(expectedBytes.map(async (expected, index) => {
        const response = await fetch(`download/game-${index + 1}.bin`);
        if (!response.ok) throw new Error('Part missing');
        const part = await response.arrayBuffer();
        if (part.byteLength !== expected) throw new Error('Wrong part size');
        return part;
      }));
      preparedGame = new Blob(parts, { type: 'application/zip' });
    }
    const url = URL.createObjectURL(preparedGame);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'VOXEL-STRIKE_1.0_Windows.zip';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    downloadStatus.textContent = 'Архив готов. Проверь список загрузок браузера.';
  } catch {
    document.querySelector('#download').scrollIntoView();
    downloadStatus.textContent = 'Не удалось скачать игру. Попробуй ещё раз.';
  } finally {
    downloadBusy = false;
    for (const link of gameLinks) link.removeAttribute('aria-busy');
  }
}
for (const link of gameLinks) link.addEventListener('click', downloadGame);
