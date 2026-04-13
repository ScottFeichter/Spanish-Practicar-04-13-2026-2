// --- FIND MODAL ---
$('btn-open-find').addEventListener('click', () => {
  $('find-modal').style.display = 'flex';
  $('lookup-term').value = '';
  $('lookup-id').value = '';
  $('lookup-tag').value = '';
  $('find-modal-results').innerHTML = '';
});

$('btn-close-find-modal').addEventListener('click', () => {
  $('find-modal').style.display = 'none';
});

$('find-modal').addEventListener('click', (e) => {
  if (e.target === $('find-modal')) $('find-modal').style.display = 'none';
});

// --- SEARCH ---
$('btn-lookup').addEventListener('click', async () => {
  const term = $('lookup-term').value.trim();
  const id = $('lookup-id').value.trim();
  const tag = $('lookup-tag').value.trim();
  const container = $('find-modal-results');
  container.innerHTML = '';

  if (id) {
    try {
      const res = await fetch(API);
      const cards = await res.json();
      const card = cards.find(c => c._id.endsWith(id));
      if (!card) { container.textContent = 'No card found with that ID'; return; }
      $('find-modal').style.display = 'none';
      renderCardDisplay(card);
      return;
    } catch { container.textContent = 'Error searching by ID'; return; }
  }

  if (!term && !tag) { container.textContent = 'Enter a term, ID, or tag'; return; }

  const res = await fetch(API);
  const cards = await res.json();
  let matches;

  if (tag) {
    matches = cards.filter(c => (c.tags || []).some(t => t.toLowerCase().includes(tag.toLowerCase())));
  } else {
    matches = cards.filter(c => c.correctInfo.term.toLowerCase().includes(term.toLowerCase()));
  }

  if (!matches.length) { container.textContent = 'No results'; return; }

  matches.forEach(card => {
    const div = document.createElement('div');
    div.className = 'lookup-card';

    const label = document.createElement('span');
    label.innerHTML = `<strong>${escapeHtml(card.correctInfo.term)}</strong> <em>(${escapeHtml(card.correctInfo.type || '')})</em>`;
    label.style.cursor = 'pointer';
    label.addEventListener('click', () => {
      $('find-modal').style.display = 'none';
      renderCardDisplay(card);
    });
    div.appendChild(label);

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
      $('find-modal').style.display = 'none';
      editCard(card._id);
    });
    div.appendChild(editBtn);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteCard(card._id));
    div.appendChild(deleteBtn);

    container.appendChild(div);
  });
});

async function editCard(id) {
  const res = await fetch(`${API}/${id}`);
  const card = await res.json();
  populateForm(card);
  state.editingId = id;
  openModal(true);
}

async function deleteCard(id) {
  if (!confirm('Delete this card?')) return;
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  $('btn-lookup').click();
  $('card-display').style.display = 'none';
}
