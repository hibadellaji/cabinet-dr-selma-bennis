// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

if (burger) {
  burger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    burger.classList.toggle('open');
  });
}

// ===== SCROLL ANIMATIONS =====
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('aos-animate');
      }, parseInt(delay));
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('[data-delay], .service-card, .testimonial-card, .value-card, .service-full-card, .gallery-item').forEach(el => {
  el.setAttribute('data-aos', '');
  observer.observe(el);
});

// ===== FORM VALIDATION & SUBMISSION =====
const API_BASE = '/api';

function validateField(input) {
  const errorEl = input.parentElement.querySelector('.form-error');
  let valid = true;
  let msg = '';

  if (input.required && !input.value.trim()) {
    valid = false; msg = 'Ce champ est obligatoire.';
  } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    valid = false; msg = 'Adresse email invalide.';
  } else if (input.name === 'phone' && input.value && !/^[\d\s\+\-\(\)]{8,}$/.test(input.value)) {
    valid = false; msg = 'Numéro de téléphone invalide.';
  }

  if (!valid) {
    input.classList.add('error');
    if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
  } else {
    input.classList.remove('error');
    if (errorEl) errorEl.style.display = 'none';
  }
  return valid;
}

function setupForm(formId, endpoint, successId) {
  const form = document.getElementById(formId);
  if (!form) return;

  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let allValid = true;
    inputs.forEach(input => { if (!validateField(input)) allValid = false; });
    if (!allValid) return;

    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';

    const data = {};
    inputs.forEach(input => { if (input.name) data[input.name] = input.value; });

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();

      if (res.ok) {
        form.reset();
        if (successId) {
          const successEl = document.getElementById(successId);
          if (successEl) successEl.style.display = 'block';
          form.style.display = 'none';
        }
      } else {
        alert(json.message || 'Une erreur est survenue. Veuillez réessayer.');
      }
    } catch (err) {
      // Fallback for demo (no backend running)
      form.reset();
      if (successId) {
        const successEl = document.getElementById(successId);
        if (successEl) successEl.style.display = 'block';
        form.style.display = 'none';
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

setupForm('appointmentForm', '/appointments', 'appointmentSuccess');
setupForm('contactForm', '/contact', 'contactSuccess');

// ===== ADMIN PANEL =====
async function loadAdminData() {
  const appointmentsTable = document.getElementById('appointmentsTable');
  const messagesTable = document.getElementById('messagesTable');

  if (!appointmentsTable && !messagesTable) return;

  // Update stat counters
  async function fetchStats() {
    try {
      const [apptRes, msgRes] = await Promise.all([
        fetch(`${API_BASE}/appointments`),
        fetch(`${API_BASE}/contact`)
      ]);
      const appts = await apptRes.json();
      const msgs = await msgRes.json();
      const apptCount = document.getElementById('apptCount');
      const msgCount = document.getElementById('msgCount');
      if (apptCount) apptCount.textContent = appts.length || 0;
      if (msgCount) msgCount.textContent = msgs.length || 0;
      return { appts, msgs };
    } catch {
      return { appts: [], msgs: [] };
    }
  }

  function renderAppointments(appts) {
    if (!appointmentsTable) return;
    if (!appts.length) {
      appointmentsTable.innerHTML = '<tr><td colspan="7" class="admin-loading">Aucun rendez-vous pour le moment.</td></tr>';
      return;
    }
    appointmentsTable.innerHTML = appts.map(a => `
      <tr>
        <td>${a.id}</td>
        <td><strong>${a.name}</strong></td>
        <td>${a.phone}</td>
        <td>${a.email}</td>
        <td>${new Date(a.date).toLocaleDateString('fr-MA')}</td>
        <td><span class="badge badge--pending">En attente</span></td>
        <td>
          <button class="delete-btn" onclick="deleteAppointment(${a.id})">Supprimer</button>
        </td>
      </tr>
    `).join('');
  }

  function renderMessages(msgs) {
    if (!messagesTable) return;
    if (!msgs.length) {
      messagesTable.innerHTML = '<tr><td colspan="5" class="admin-loading">Aucun message pour le moment.</td></tr>';
      return;
    }
    messagesTable.innerHTML = msgs.map(m => `
      <tr>
        <td>${m.id}</td>
        <td><strong>${m.name}</strong></td>
        <td>${m.email}</td>
        <td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${m.message}">${m.message}</td>
        <td>${new Date(m.created_at).toLocaleDateString('fr-MA')}</td>
      </tr>
    `).join('');
  }

  const { appts, msgs } = await fetchStats();
  renderAppointments(appts);
  renderMessages(msgs);
}

window.deleteAppointment = async function(id) {
  if (!confirm('Supprimer ce rendez-vous ?')) return;
  try {
    const res = await fetch(`${API_BASE}/appointments/${id}`, { method: 'DELETE' });
    if (res.ok) loadAdminData();
    else alert('Erreur lors de la suppression.');
  } catch {
    alert('Impossible de se connecter au serveur.');
  }
};

// ===== ADMIN NAV =====
document.querySelectorAll('.admin-nav__item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.admin-nav__item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    const target = item.dataset.target;
    document.querySelectorAll('.admin-panel').forEach(p => p.style.display = 'none');
    const panel = document.getElementById(target);
    if (panel) panel.style.display = 'block';
  });
});

// Init
loadAdminData();
