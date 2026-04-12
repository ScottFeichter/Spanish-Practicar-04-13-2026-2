$('btn-lookup').addEventListener('click', async () => {
  const term = $('lookup-term').value.trim();
  if (!term) return;
  const res = await fetch(API);
  const cards = await res.json();
  const matches = cards.filter(c => c.correctInfo.term.toLowerCase().includes(term.toLowerCase()));
  const container = $('lookup-results');
  container.innerHTML = '';
  if (!matches.length) { container.textContent = 'No results'; return; }
  matches.forEach(card => {
    const div = document.createElement('div');
    div.className = 'lookup-card';

    const label = document.createElement('span');
    label.innerHTML = `<strong>${escapeHtml(card.correctInfo.term)}</strong> (${escapeHtml(card.correctInfo.type)}) `;
    div.appendChild(label);

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editCard(card._id));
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
  $('btn-add-card').style.display = 'none';
  $('btn-update-card').style.display = '';
  $('btn-cancel-edit').style.display = '';
}

async function deleteCard(id) {
  if (!confirm('Delete this card?')) return;
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  $('btn-lookup').click();
}
