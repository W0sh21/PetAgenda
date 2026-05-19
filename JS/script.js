/* =========================================
   PETAGENDA — script.js
   Agendamento de Petshop
   ========================================= */

'use strict';

// =========================================
//  CONSTANTS & CONFIG
// =========================================
const STORAGE_KEY = 'petagenda_appointments';

const PERIODS = {
  manha:  { start: 9,  end: 12, label: 'Manhã' },
  tarde:  { start: 13, end: 18, label: 'Tarde' },
  noite:  { start: 19, end: 21, label: 'Noite' },
};

// =========================================
//  STATE
// =========================================
let appointments = loadFromStorage();

// =========================================
//  DOM REFERENCES
// =========================================
const openModalBtn    = document.getElementById('open-modal-btn');
const closeModalBtn   = document.getElementById('close-modal-btn');
const cancelBtn       = document.getElementById('cancel-btn');
const modalOverlay    = document.getElementById('modal-overlay');
const appointmentForm = document.getElementById('appointment-form');
const currentDateEl   = document.getElementById('current-date-display');
const toast           = document.getElementById('success-toast');
const toastMessage    = document.getElementById('toast-message');

// Period lists & empty states
const listManha   = document.getElementById('list-manha');
const listTarde   = document.getElementById('list-tarde');
const listNoite   = document.getElementById('list-noite');
const emptyManha  = document.getElementById('empty-manha');
const emptyTarde  = document.getElementById('empty-tarde');
const emptyNoite  = document.getElementById('empty-noite');

// Counters
const countManha  = document.getElementById('count-manha');
const countTarde  = document.getElementById('count-tarde');
const countNoite  = document.getElementById('count-noite');
const countTotal  = document.getElementById('count-total');

// Form fields
const fieldTutor   = document.getElementById('tutor-name');
const fieldPet     = document.getElementById('pet-name');
const fieldPhone   = document.getElementById('phone');
const fieldService = document.getElementById('service');
const fieldDate    = document.getElementById('appt-date');
const fieldTime    = document.getElementById('appt-time');

// =========================================
//  STORAGE HELPERS
// =========================================
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : getDefaultAppointments();
  } catch {
    return getDefaultAppointments();
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

/** Seed with sample data on first load */
function getDefaultAppointments() {
  const today = getTodayString();
  return [
    {
      id: uid(),
      tutorName: 'Fernanda Costa',
      petName:   'Thor',
      phone:     '(11) 9 8765-4321',
      service:   'Vacinação',
      date:      today,
      time:      '09:00',
    },
    {
      id: uid(),
      tutorName: 'Pedro Martins',
      petName:   'Bella',
      phone:     '(11) 9 1234-5678',
      service:   'Aplicação de Anti-pulgas',
      date:      today,
      time:      '14:00',
    },
    {
      id: uid(),
      tutorName: 'Juliana Rocha',
      petName:   'Simba',
      phone:     '(21) 9 9988-7766',
      service:   'Tosa Higiênica',
      date:      today,
      time:      '15:00',
    },
    {
      id: uid(),
      tutorName: 'João Souza',
      petName:   'Mel',
      phone:     '(11) 9 5550-1234',
      service:   'Corte de Unhas',
      date:      today,
      time:      '13:00',
    },
    {
      id: uid(),
      tutorName: 'Ana Lima',
      petName:   'Max',
      phone:     '(31) 9 7777-8888',
      service:   'Banho Completo',
      date:      today,
      time:      '20:00',
    },
  ];
}

// =========================================
//  UTILITY FUNCTIONS
// =========================================
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

function getTimePeriod(time) {
  const hour = parseInt(time.split(':')[0], 10);
  if (hour >= 9 && hour <= 12)  return 'manha';
  if (hour >= 13 && hour <= 18) return 'tarde';
  if (hour >= 19 && hour <= 21) return 'noite';
  return null;
}

function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2)  return `(${digits}`;
  if (digits.length <= 6)  return `(${digits.slice(0,2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0,2)}) ${digits.slice(2,6)}-${digits.slice(6)}`;
  return `(${digits.slice(0,2)}) ${digits.slice(2,3)} ${digits.slice(3,7)}-${digits.slice(7)}`;
}

function formatDateLabel(dateStr) {
  const today    = getTodayString();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  if (dateStr === today)        return null; // no badge for today
  if (dateStr === tomorrowStr)  return 'Amanhã';
  return formatDateDisplay(dateStr);
}

// =========================================
//  DATE DISPLAY (Header)
// =========================================
function updateHeaderDate() {
  const now    = new Date();
  const days   = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
  const months = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const weekday = days[now.getDay()];
  const day     = now.getDate();
  const month   = months[now.getMonth()];
  const year    = now.getFullYear();
  currentDateEl.textContent = `${weekday}, ${day} de ${month} de ${year}`;
}

// =========================================
//  RENDER APPOINTMENTS
// =========================================
function renderAll() {
  // Clear lists
  listManha.innerHTML = '';
  listTarde.innerHTML = '';
  listNoite.innerHTML = '';

  const today = getTodayString();

  // Sort by date then time
  const sorted = [...appointments].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.time.localeCompare(b.time);
  });

  let counts = { manha: 0, tarde: 0, noite: 0 };

  sorted.forEach(appt => {
    const period = getTimePeriod(appt.time);
    if (!period) return;

    counts[period]++;

    const card = buildAppointmentCard(appt, today);

    if (period === 'manha') listManha.appendChild(card);
    if (period === 'tarde') listTarde.appendChild(card);
    if (period === 'noite') listNoite.appendChild(card);
  });

  // Toggle empty states
  toggleEmpty('manha', counts.manha);
  toggleEmpty('tarde', counts.tarde);
  toggleEmpty('noite', counts.noite);

  // Update counters
  countManha.textContent = counts.manha;
  countTarde.textContent = counts.tarde;
  countNoite.textContent = counts.noite;
  countTotal.textContent = counts.manha + counts.tarde + counts.noite;
}

function toggleEmpty(period, count) {
  const emptyEl = document.getElementById(`empty-${period}`);
  const listEl  = document.getElementById(`list-${period}`);
  if (count === 0) {
    emptyEl.classList.remove('hidden');
    listEl.classList.add('hidden');
  } else {
    emptyEl.classList.add('hidden');
    listEl.classList.remove('hidden');
  }
}

// =========================================
//  BUILD APPOINTMENT CARD
// =========================================
function buildAppointmentCard(appt, todayStr) {
  const card = document.createElement('div');
  card.className = 'appt-card';
  card.dataset.id = appt.id;

  const dateLabel = formatDateLabel(appt.date);

  card.innerHTML = `
    <div class="appt-time">
      <span class="time-value">${appt.time}</span>
      <span class="time-label">horário</span>
    </div>
    <div class="appt-info">
      <div class="appt-names">
        <span class="appt-pet">${escapeHtml(appt.petName)}</span>
        <span class="appt-separator"></span>
        <span class="appt-tutor">${escapeHtml(appt.tutorName)}</span>
        ${dateLabel ? `<span class="appt-date-badge"><i class="ph ph-calendar"></i>${dateLabel}</span>` : ''}
      </div>
      <div class="appt-service">
        <i class="ph-fill ph-scissors"></i>
        ${escapeHtml(appt.service)}
      </div>
      <div class="appt-phone">
        <i class="ph ph-phone"></i>
        ${escapeHtml(appt.phone)}
      </div>
    </div>
    <div class="appt-actions">
      <button class="btn-delete" data-id="${appt.id}" title="Remover agendamento" aria-label="Remover agendamento de ${escapeHtml(appt.petName)}">
        <i class="ph ph-trash"></i>
        <span>Remover</span>
      </button>
    </div>
  `;

  // Delete button event
  card.querySelector('.btn-delete').addEventListener('click', () => {
    deleteAppointment(appt.id, appt.petName);
  });

  return card;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}

// =========================================
//  DELETE APPOINTMENT
// =========================================
function deleteAppointment(id, petName) {
  // Animate out
  const card = document.querySelector(`.appt-card[data-id="${id}"]`);
  if (card) {
    card.style.transition = 'all 0.25s ease';
    card.style.opacity = '0';
    card.style.transform = 'translateX(20px)';
    setTimeout(() => {
      appointments = appointments.filter(a => a.id !== id);
      saveToStorage();
      renderAll();
      showToast(`Agendamento de ${petName} removido.`, 'remove');
    }, 240);
  }
}

// =========================================
//  FORM — OPEN / CLOSE MODAL
// =========================================
function openModal() {
  // Set default date to today
  fieldDate.value = getTodayString();
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  // Focus first field after animation
  setTimeout(() => fieldTutor.focus(), 300);
}

function closeModal() {
  modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
  resetForm();
}

function resetForm() {
  appointmentForm.reset();
  clearAllErrors();
  fieldDate.value = getTodayString();
}

// =========================================
//  FORM — VALIDATION
// =========================================
const validators = {
  'tutor-name': {
    field: () => fieldTutor,
    error: 'error-tutor-name',
    validate: v => v.trim().length >= 2,
    message: 'Informe o nome completo do tutor (mínimo 2 caracteres).',
  },
  'pet-name': {
    field: () => fieldPet,
    error: 'error-pet-name',
    validate: v => v.trim().length >= 2,
    message: 'Informe o nome do pet (mínimo 2 caracteres).',
  },
  'phone': {
    field: () => fieldPhone,
    error: 'error-phone',
    validate: v => v.replace(/\D/g,'').length >= 10,
    message: 'Informe um telefone válido.',
  },
  'service': {
    field: () => fieldService,
    error: 'error-service',
    validate: v => v.trim().length >= 3,
    message: 'Descreva o serviço (mínimo 3 caracteres).',
  },
  'appt-date': {
    field: () => fieldDate,
    error: 'error-date',
    validate: v => v !== '',
    message: 'Selecione a data do agendamento.',
  },
  'appt-time': {
    field: () => fieldTime,
    error: 'error-time',
    validate: v => v !== '',
    message: 'Selecione um horário disponível.',
  },
};

function validateField(key) {
  const cfg   = validators[key];
  const el    = cfg.field();
  const value = el.value;
  const valid = cfg.validate(value);
  const errEl = document.getElementById(cfg.error);

  if (!valid) {
    el.classList.add('error');
    errEl.textContent = cfg.message;
    errEl.classList.add('visible');
  } else {
    el.classList.remove('error');
    errEl.textContent = '';
    errEl.classList.remove('visible');
  }

  return valid;
}

function validateAll() {
  let allValid = true;
  Object.keys(validators).forEach(key => {
    if (!validateField(key)) allValid = false;
  });
  return allValid;
}

function clearAllErrors() {
  Object.keys(validators).forEach(key => {
    const cfg = validators[key];
    const el  = cfg.field();
    el.classList.remove('error');
    const errEl = document.getElementById(cfg.error);
    errEl.textContent = '';
    errEl.classList.remove('visible');
  });
}

// =========================================
//  FORM — SUBMIT
// =========================================
appointmentForm.addEventListener('submit', e => {
  e.preventDefault();

  if (!validateAll()) return;

  const newAppt = {
    id:        uid(),
    tutorName: fieldTutor.value.trim(),
    petName:   fieldPet.value.trim(),
    phone:     fieldPhone.value.trim(),
    service:   fieldService.value.trim(),
    date:      fieldDate.value,
    time:      fieldTime.value,
  };

  appointments.push(newAppt);
  saveToStorage();
  renderAll();
  closeModal();
  showToast(`${newAppt.petName} agendado(a) com sucesso!`);
});

// =========================================
//  REAL-TIME PHONE MASK
// =========================================
fieldPhone.addEventListener('input', () => {
  fieldPhone.value = formatPhone(fieldPhone.value);
});

// =========================================
//  REAL-TIME FIELD VALIDATION (on blur)
// =========================================
Object.keys(validators).forEach(key => {
  const el = validators[key].field();
  el.addEventListener('blur', () => validateField(key));
  el.addEventListener('input', () => {
    if (el.classList.contains('error')) validateField(key);
  });
});

// =========================================
//  MODAL EVENTS
// =========================================
openModalBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

// Close on overlay click (outside container)
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
    closeModal();
  }
});

// =========================================
//  TOAST NOTIFICATION
// =========================================
let toastTimeout;

function showToast(message, type = 'success') {
  const icon = toast.querySelector('i');

  if (type === 'remove') {
    icon.className = 'ph-fill ph-trash';
    icon.style.color = '#E63946';
  } else {
    icon.className = 'ph-fill ph-check-circle';
    icon.style.color = '#2EC4B6';
  }

  toastMessage.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

// =========================================
//  INIT
// =========================================
function init() {
  updateHeaderDate();
  renderAll();
}

init();
