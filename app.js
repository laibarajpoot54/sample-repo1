// Simple Contact Manager - uses localStorage
(function () {
  'use strict';

  const STORAGE_KEY = 'contacts_v1';
  let contacts = [];

  // DOM refs
  const contactsList = document.getElementById('contactsList');
  const addForm = document.getElementById('addForm');
  const editForm = document.getElementById('editForm');

  // Load from storage or seed sample
  function loadContacts() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) contacts = JSON.parse(raw);
    else {
      contacts = [
        { id: Date.now(), name: 'Alice Johnson', email: 'alice@example.com', phone: '555-1234' },
        { id: Date.now()+1, name: 'Bob Martin', email: 'bob@example.com', phone: '555-5678' }
      ];
      saveContacts();
    }
  }

  function saveContacts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }

  function renderContacts() {
    contactsList.innerHTML = '';
    if (!contacts.length) {
      contactsList.innerHTML = `<tr><td colspan="4" class="text-center text-muted p-4">No contacts yet. Add one!</td></tr>`;
      return;
    }

    contacts.forEach(c => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(c.name)}</td>
        <td>${escapeHtml(c.email)}</td>
        <td>${escapeHtml(c.phone || '')}</td>
        <td>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${c.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${c.id}">Delete</button>
          </div>
        </td>
      `;
      contactsList.appendChild(tr);
    });
  }

  // Basic escape for user-provided strings when injecting HTML
  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Add contact
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();

    if (!name || !email) return; // HTML required will prevent normally

    contacts.unshift({ id: Date.now(), name, email, phone });
    saveContacts();
    renderContacts();

    // reset & hide modal
    addForm.reset();
    const addModalEl = document.getElementById('addModal');
    const addModal = bootstrap.Modal.getInstance(addModalEl);
    addModal.hide();
  });

  // Delegate table buttons
  document.getElementById('contactsTable').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = parseInt(btn.dataset.id, 10);
    const action = btn.dataset.action;
    if (action === 'delete') {
      deleteContact(id);
    } else if (action === 'edit') {
      openEditModal(id);
    }
  });

  function deleteContact(id) {
    if (!confirm('Delete this contact?')) return;
    contacts = contacts.filter(c => c.id !== id);
    saveContacts();
    renderContacts();
  }

  function openEditModal(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    document.getElementById('editId').value = contact.id;
    document.getElementById('editName').value = contact.name;
    document.getElementById('editEmail').value = contact.email;
    document.getElementById('editPhone').value = contact.phone || '';

    const editModalEl = document.getElementById('editModal');
    const editModal = new bootstrap.Modal(editModalEl);
    editModal.show();
  }

  // Save edits
  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = parseInt(document.getElementById('editId').value, 10);
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const phone = document.getElementById('editPhone').value.trim();

    const idx = contacts.findIndex(c => c.id === id);
    if (idx === -1) return;

    contacts[idx].name = name;
    contacts[idx].email = email;
    contacts[idx].phone = phone;

    saveContacts();
    renderContacts();

    const editModalEl = document.getElementById('editModal');
    const editModal = bootstrap.Modal.getInstance(editModalEl);
    editModal.hide();
  });

  // Init
  loadContacts();
  renderContacts();
})();