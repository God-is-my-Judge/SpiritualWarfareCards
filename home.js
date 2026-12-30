// With JavaScript off the same links open the full card on its own.
(() => {
  const reader = document.querySelector('.card-reader');
  if (!reader?.showModal) return;
  const image = reader.querySelector('img');
  for (const link of document.querySelectorAll('[data-card]')) {
    const card = document.querySelector(`.hand [data-card="${link.dataset.card}"] img`);
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = card.src;
      image.alt = card.alt;
      reader.showModal();
    });
  }
  reader.addEventListener('click', event => {
    if (event.target === reader) reader.close();
  });
})();
