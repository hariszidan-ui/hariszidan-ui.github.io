const STORAGE_KEY = 'mono_timeuntil_state_v1';

// SVG Icons (Monochrome)
const TRASH_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
const COG_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;

// DOM Elements
const titleEl = document.getElementById('title');
const currentTimeEl = document.getElementById('current-time');
const countdownDisplayEl = document.getElementById('countdown-display');
const countdownEditInput = document.getElementById('countdown-edit-input');
const progressFillEl = document.getElementById('progress-fill');
const progressMarkersEl = document.getElementById('progress-markers');
const overtimeBannerEl = document.getElementById('overtime-banner');
const progressPctEl = document.getElementById('progress-pct');

const historyListEl = document.getElementById('history-list');
const createTimerBtn = document.getElementById('create-timer-btn');
const milestoneListEl = document.getElementById('milestone-list');
const addMilestoneBtn = document.getElementById('add-milestone-btn');

const leftSidebarEl = document.getElementById('timeuntil-history');
const rightSidebarEl = document.getElementById('timeuntil-milestone');
const sidebarBackdropEl = document.getElementById('sidebar-backdrop');
const openHistoryBtn = document.getElementById('open-history-btn');
const openMilestoneBtn = document.getElementById('open-milestone-btn');
const closeHistoryBtn = document.getElementById('close-history-btn');
const closeMilestoneBtn = document.getElementById('close-milestone-btn');

const resetBtn = document.getElementById('reset-btn');
const set24hBtn = document.getElementById('set-24h-btn');
const moreBtn = document.getElementById('more-btn');

// Modals
const timerModal = document.getElementById('timer-modal');
const closeTimerModalBtn = document.getElementById('close-timer-modal');
const timerConfigForm = document.getElementById('timer-config-form');
const cfgHours = document.getElementById('cfg-hours');
const cfgMinutes = document.getElementById('cfg-minutes');
const cfgSeconds = document.getElementById('cfg-seconds');

const milestoneModal = document.getElementById('milestone-modal');
const closeMilestoneModalBtn = document.getElementById('close-milestone-modal');
const milestoneRuleForm = document.getElementById('milestone-rule-form');
const msRuleType = document.getElementById('ms-rule-type');
const msPercentGroup = document.getElementById('ms-percent-group');
const msBeforeGroup = document.getElementById('ms-before-group');
const msPercentVal = document.getElementById('ms-percent-val');
const msBeforeH = document.getElementById('ms-before-h');
const msBeforeM = document.getElementById('ms-before-m');
const msBeforeS = document.getElementById('ms-before-s');

let editingMilestoneId = null;

// Default Factory
function createTimerObject(title = 'Focus Session', durationMs = 60 * 60 * 1000) {
  const now = Date.now();
  return {
    id: `t-${now}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    startTime: now,
    targetTime: now + durationMs,
    durationMs,
    milestones: [
      { id: `m-${now}-1`, name: 'Quarter Mark', checked: true, ruleType: 'percent', ruleValue: 25 },
      { id: `m-${now}-2`, name: 'Halfway Point', checked: true, ruleType: 'percent', ruleValue: 50 },
      { id: `m-${now}-3`, name: 'Final Stretch', checked: true, ruleType: 'before', ruleValue: 15 * 60 * 1000 }
    ]
  };
}

// State Load & Save
function normalizeTimer(t, index) {
  const now = Date.now();
  const durationMs = typeof t?.durationMs === 'number' && t.durationMs > 0 ? t.durationMs : 60 * 60 * 1000;
  const targetTime = typeof t?.targetTime === 'number' ? t.targetTime : now + durationMs;
  const startTime = typeof t?.startTime === 'number' ? t.startTime : targetTime - durationMs;
  const milestones = Array.isArray(t?.milestones)
    ? t.milestones.map((m, mIdx) => ({
        id: typeof m?.id === 'string' ? m.id : `m-${now}-${index}-${mIdx}`,
        name: typeof m?.name === 'string' && m.name.trim() ? m.name.trim() : 'Milestone',
        checked: Boolean(m?.checked),
        ruleType: m?.ruleType === 'before' ? 'before' : 'percent',
        ruleValue: typeof m?.ruleValue === 'number' && m.ruleValue > 0 ? m.ruleValue : 50
      }))
    : [];

  return {
    id: typeof t?.id === 'string' ? t.id : `t-${now}-${index}`,
    title: typeof t?.title === 'string' && t.title.trim() ? t.title.trim() : 'Untitled Timer',
    startTime,
    targetTime,
    durationMs,
    milestones
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.timers) && parsed.timers.length > 0) {
        const timers = parsed.timers.map(normalizeTimer);
        const hasActive = timers.some((t) => t.id === parsed.activeTimerId);
        return {
          use24HourClock: parsed.use24HourClock !== false,
          activeTimerId: hasActive ? parsed.activeTimerId : timers[0].id,
          timers
        };
      }
    }
  } catch (err) {
    console.error('Failed to load state:', err);
  }
  const initialTimer = createTimerObject();
  return {
    use24HourClock: true,
    activeTimerId: initialTimer.id,
    timers: [initialTimer]
  };
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save state:', err);
  }
}

function getActiveTimer() {
  return state.timers.find((t) => t.id === state.activeTimerId) || state.timers[0];
}

// Reset any timer that has already entered negative overtime upon page load/close/reload
function resetExpiredTimers() {
  const now = Date.now();
  let changed = false;
  state.timers.forEach((t) => {
    if (now > t.targetTime) {
      t.startTime = now;
      t.targetTime = now + t.durationMs;
      changed = true;
    }
  });
  if (changed) saveState();
}

// Formatting Helpers
function formatHHHHMMSS(ms) {
  const isNeg = ms < 0;
  const absSec = isNeg
    ? Math.floor(Math.abs(ms) / 1000)
    : Math.ceil(ms / 1000);
  const hours = Math.floor(absSec / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;

  const hh = hours >= 100 ? String(hours).padStart(4, '0') : String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const prefix = isNeg && absSec > 0 ? '-' : '';
  return `${prefix}${hh}:${mm}:${ss}`;
}

// Compact 2-unit combo for left sidebar (e.g., "2d 4h", "14h 30m", "45m 10s")
function formatTwoUnitCombo(durationMs) {
  const totalSec = Math.max(1, Math.floor(durationMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${seconds}s`;
}

function formatMilestoneRuleLabel(ms, timer) {
  if (ms.ruleType === 'percent') {
    return `${ms.ruleValue}% elapsed`;
  }
  return `${formatTwoUnitCombo(ms.ruleValue)} before`;
}

function getMilestonePercentPosition(ms, timer) {
  if (ms.ruleType === 'percent') {
    return Math.min(100, Math.max(0, ms.ruleValue));
  }
  if (timer.durationMs <= 0) return 0;
  const triggerElapsed = timer.durationMs - ms.ruleValue;
  return Math.min(100, Math.max(0, (triggerElapsed / timer.durationMs) * 100));
}

// 1. Topbar Current Time (Click toggles 24h vs AM/PM)
function updateClock() {
  const now = new Date();
  currentTimeEl.textContent = now.toLocaleTimeString([], {
    hour12: !state.use24HourClock,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

currentTimeEl.addEventListener('click', () => {
  state.use24HourClock = !state.use24HourClock;
  saveState();
  updateClock();
});

// Shared plaintext inline editor behavior
function attachPlaintextEditable(el, onCommit) {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      el.blur();
    }
  });

  el.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text/plain').replace(/\r?\n/g, ' ');
    if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
      document.execCommand('insertText', false, text);
    } else {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      range.collapse(false);
    }
  });

  el.addEventListener('blur', onCommit);
}

// 2. Topbar In-Place Editable Title
attachPlaintextEditable(titleEl, () => {
  const active = getActiveTimer();
  const clean = titleEl.textContent.trim() || 'Untitled Timer';
  titleEl.textContent = clean;
  active.title = clean;
  saveState();
  renderHistory();
  updateTick();
});

// 3. Countdown Tick & Tall Milestone Progress Bar
function updateTick() {
  const timer = getActiveTimer();
  if (!timer) return;

  const now = Date.now();
  const remaining = timer.targetTime - now;
  const elapsed = now - timer.startTime;
  const isOvertime = remaining < 0;
  const formatted = formatHHHHMMSS(remaining);

  // Countdown text, tab title & red overtime styling
  countdownDisplayEl.textContent = formatted;
  countdownDisplayEl.classList.toggle('overtime', isOvertime);
  document.title = `${formatted} · ${timer.title}`;

  // Progress percentage & bar fill
  let pct = 100;
  if (timer.durationMs > 0) {
    pct = Math.min(100, Math.max(0, (elapsed / timer.durationMs) * 100));
  }

  progressFillEl.style.width = `${pct.toFixed(2)}%`;
  progressFillEl.classList.toggle('overtime', isOvertime);
  overtimeBannerEl.classList.toggle('hidden', !isOvertime);
  progressPctEl.textContent = isOvertime ? '100.0%+' : `${pct.toFixed(1)}%`;
}

// 4. Click Countdown to Edit Remaining Time Manually (HHHH:MM:SS)
function cancelCountdownEdit() {
  countdownEditInput.classList.add('hidden');
  countdownDisplayEl.classList.remove('hidden');
}

countdownDisplayEl.addEventListener('click', () => {
  const timer = getActiveTimer();
  const rem = Math.max(0, timer.targetTime - Date.now());
  countdownEditInput.value = formatHHHHMMSS(rem);
  countdownDisplayEl.classList.add('hidden');
  countdownEditInput.classList.remove('hidden');
  countdownEditInput.focus();
  countdownEditInput.select();
});

function commitManualRemainingTime() {
  if (countdownEditInput.classList.contains('hidden')) return;

  const raw = countdownEditInput.value.trim();
  cancelCountdownEdit();

  const rawParts = raw.split(':').map((part) => part.trim());
  if (!rawParts.every((part) => /^\d+$/.test(part))) return;
  const parts = rawParts.map((part) => parseInt(part, 10));

  let newRemainingMs = null;
  if (parts.length === 3) {
    newRemainingMs = (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
  } else if (parts.length === 2) {
    newRemainingMs = (parts[0] * 60 + parts[1]) * 1000;
  } else if (parts.length === 1) {
    newRemainingMs = parts[0] * 60 * 1000;
  }

  if (newRemainingMs !== null && newRemainingMs > 0) {
    const timer = getActiveTimer();
    const now = Date.now();
    timer.targetTime = now + newRemainingMs;
    if (newRemainingMs > timer.durationMs) {
      timer.durationMs = newRemainingMs;
      timer.startTime = now;
    } else {
      timer.startTime = timer.targetTime - timer.durationMs;
    }
    saveState();
    renderAll();
  }
}

countdownEditInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    commitManualRemainingTime();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    cancelCountdownEdit();
  }
});

countdownEditInput.addEventListener('blur', commitManualRemainingTime);

// 5. Left Sidebar: History List
function renderHistory() {
  const active = getActiveTimer();
  historyListEl.innerHTML = '';

  state.timers.forEach((t) => {
    const li = document.createElement('li');
    li.className = `history-item ${t.id === active.id ? 'active' : ''}`;
    li.innerHTML = `
      <div class="history-info">
        <div class="history-name">${escapeHtml(t.title)}</div>
        <div class="history-duration">${formatTwoUnitCombo(t.durationMs)}</div>
      </div>
      <div class="card-actions">
        ${
          state.timers.length > 1
            ? `<button class="action-icon-btn delete" type="button" title="Delete timer">${TRASH_SVG}</button>`
            : ''
        }
      </div>
    `;

    li.addEventListener('click', (e) => {
      if (e.target.closest('.delete')) return;
      state.activeTimerId = t.id;
      saveState();
      renderAll();
      closeDrawers();
    });

    const delBtn = li.querySelector('.delete');
    if (delBtn) {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.timers = state.timers.filter((item) => item.id !== t.id);
        if (state.activeTimerId === t.id) {
          state.activeTimerId = state.timers[0].id;
        }
        saveState();
        renderAll();
      });
    }

    historyListEl.appendChild(li);
  });
}

createTimerBtn.addEventListener('click', () => {
  const newTimer = createTimerObject(`Timer ${state.timers.length + 1}`, 60 * 60 * 1000);
  state.timers.unshift(newTimer);
  state.activeTimerId = newTimer.id;
  saveState();
  renderAll();
});

// 6. Right Sidebar: Milestones & Progress Bar Markers
function renderMilestonePins(timer = getActiveTimer()) {
  progressMarkersEl.innerHTML = '';
  if (!timer) return;

  timer.milestones.forEach((ms) => {
    if (!ms.checked) return;
    const posPct = getMilestonePercentPosition(ms, timer);
    const pin = document.createElement('div');
    pin.className = 'milestone-pin';
    pin.style.left = `${posPct}%`;
    pin.dataset.label = `${ms.name} (${Math.round(posPct)}%)`;
    progressMarkersEl.appendChild(pin);
  });
}

function renderMilestones() {
  const timer = getActiveTimer();
  milestoneListEl.innerHTML = '';

  timer.milestones.forEach((ms) => {
    // Render card in right sidebar
    const li = document.createElement('li');
    li.className = 'milestone-item';
    li.innerHTML = `
      <input type="checkbox" class="milestone-checkbox" ${ms.checked ? 'checked' : ''} aria-label="Toggle milestone">
      <div class="milestone-body">
        <div class="milestone-name" contenteditable="true" spellcheck="false">${escapeHtml(ms.name)}</div>
        <div class="milestone-sub">${formatMilestoneRuleLabel(ms, timer)}</div>
      </div>
      <div class="card-actions">
        <button class="action-icon-btn cfg" type="button" title="Configure milestone rule">${COG_SVG}</button>
        <button class="action-icon-btn delete" type="button" title="Delete milestone">${TRASH_SVG}</button>
      </div>
    `;

    // Toggle checklist
    const checkbox = li.querySelector('.milestone-checkbox');
    checkbox.addEventListener('change', () => {
      ms.checked = checkbox.checked;
      saveState();
      renderMilestonePins(timer);
    });

    // In-place editable milestone name (avoid rebuilding list DOM on blur so action clicks aren't swallowed)
    const nameEl = li.querySelector('.milestone-name');
    attachPlaintextEditable(nameEl, () => {
      ms.name = nameEl.textContent.trim() || 'Milestone';
      nameEl.textContent = ms.name;
      saveState();
      renderMilestonePins(timer);
    });

    // Cog icon -> open rule modal
    li.querySelector('.cfg').addEventListener('click', () => openMilestoneModal(ms.id));

    // Trash icon -> delete milestone
    li.querySelector('.delete').addEventListener('click', () => {
      timer.milestones = timer.milestones.filter((m) => m.id !== ms.id);
      saveState();
      renderMilestones();
    });

    milestoneListEl.appendChild(li);
  });

  renderMilestonePins(timer);
}

addMilestoneBtn.addEventListener('click', () => {
  const timer = getActiveTimer();
  const newMs = {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: `Milestone ${timer.milestones.length + 1}`,
    checked: true,
    ruleType: 'percent',
    ruleValue: 75
  };
  timer.milestones.push(newMs);
  saveState();
  renderMilestones();
});

// 7. Bottom Controls & Modals
resetBtn.addEventListener('click', () => {
  const timer = getActiveTimer();
  const now = Date.now();
  timer.startTime = now;
  timer.targetTime = now + timer.durationMs;
  saveState();
  renderAll();
});

set24hBtn.addEventListener('click', () => {
  const timer = getActiveTimer();
  const now = Date.now();
  timer.durationMs = 24 * 60 * 60 * 1000;
  timer.startTime = now;
  timer.targetTime = now + timer.durationMs;
  saveState();
  renderAll();
});

moreBtn.addEventListener('click', () => {
  const timer = getActiveTimer();
  const totalSec = Math.floor(timer.durationMs / 1000);
  cfgHours.value = Math.floor(totalSec / 3600);
  cfgMinutes.value = Math.floor((totalSec % 3600) / 60);
  cfgSeconds.value = totalSec % 60;
  timerModal.classList.remove('hidden');
});

closeTimerModalBtn.addEventListener('click', () => timerModal.classList.add('hidden'));
timerModal.addEventListener('click', (e) => {
  if (e.target === timerModal) timerModal.classList.add('hidden');
});

document.querySelectorAll('.chip-btn').forEach((chip) => {
  chip.addEventListener('click', () => {
    const mins = parseInt(chip.dataset.mins, 10);
    cfgHours.value = Math.floor(mins / 60);
    cfgMinutes.value = mins % 60;
    cfgSeconds.value = 0;
  });
});

timerConfigForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const h = Math.max(0, parseInt(cfgHours.value, 10) || 0);
  const m = Math.max(0, parseInt(cfgMinutes.value, 10) || 0);
  const s = Math.max(0, parseInt(cfgSeconds.value, 10) || 0);
  const totalMs = (h * 3600 + m * 60 + s) * 1000;

  if (totalMs <= 0) {
    cfgSeconds.setCustomValidity('Duration must be greater than 0 seconds.');
    cfgSeconds.reportValidity();
    return;
  }
  cfgSeconds.setCustomValidity('');

  const timer = getActiveTimer();
  const now = Date.now();
  timer.durationMs = totalMs;
  timer.startTime = now;
  timer.targetTime = now + totalMs;
  saveState();
  renderAll();
  timerModal.classList.add('hidden');
});

[cfgHours, cfgMinutes, cfgSeconds].forEach((input) => {
  input.addEventListener('input', () => cfgSeconds.setCustomValidity(''));
});

// Milestone Rule Modal
function openMilestoneModal(msId) {
  const timer = getActiveTimer();
  const ms = timer.milestones.find((m) => m.id === msId);
  if (!ms) return;

  editingMilestoneId = msId;
  msRuleType.value = ms.ruleType;
  syncMilestoneRuleFields();

  if (ms.ruleType === 'percent') {
    msPercentVal.value = ms.ruleValue;
  } else {
    const totalSec = Math.floor(ms.ruleValue / 1000);
    msBeforeH.value = Math.floor(totalSec / 3600);
    msBeforeM.value = Math.floor((totalSec % 3600) / 60);
    msBeforeS.value = totalSec % 60;
  }

  milestoneModal.classList.remove('hidden');
}

function syncMilestoneRuleFields() {
  const isPercent = msRuleType.value === 'percent';
  msPercentGroup.classList.toggle('hidden', !isPercent);
  msBeforeGroup.classList.toggle('hidden', isPercent);
}

msRuleType.addEventListener('change', syncMilestoneRuleFields);
closeMilestoneModalBtn.addEventListener('click', () => milestoneModal.classList.add('hidden'));
milestoneModal.addEventListener('click', (e) => {
  if (e.target === milestoneModal) milestoneModal.classList.add('hidden');
});

milestoneRuleForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const timer = getActiveTimer();
  const ms = timer.milestones.find((m) => m.id === editingMilestoneId);
  if (!ms) return;

  ms.ruleType = msRuleType.value;
  if (ms.ruleType === 'percent') {
    ms.ruleValue = Math.min(100, Math.max(1, parseInt(msPercentVal.value, 10) || 50));
  } else {
    const h = Math.max(0, parseInt(msBeforeH.value, 10) || 0);
    const m = Math.max(0, parseInt(msBeforeM.value, 10) || 0);
    const s = Math.max(0, parseInt(msBeforeS.value, 10) || 0);
    ms.ruleValue = Math.max(1000, (h * 3600 + m * 60 + s) * 1000);
  }

  saveState();
  renderMilestones();
  milestoneModal.classList.add('hidden');
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

// Mobile Portrait Drawers
function openDrawer(sidebarEl) {
  leftSidebarEl.classList.toggle('open', sidebarEl === leftSidebarEl);
  rightSidebarEl.classList.toggle('open', sidebarEl === rightSidebarEl);
  sidebarBackdropEl.classList.remove('hidden');
}

function closeDrawers() {
  leftSidebarEl.classList.remove('open');
  rightSidebarEl.classList.remove('open');
  sidebarBackdropEl.classList.add('hidden');
}

openHistoryBtn.addEventListener('click', () => openDrawer(leftSidebarEl));
openMilestoneBtn.addEventListener('click', () => openDrawer(rightSidebarEl));
closeHistoryBtn.addEventListener('click', closeDrawers);
closeMilestoneBtn.addEventListener('click', closeDrawers);
sidebarBackdropEl.addEventListener('click', closeDrawers);

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!timerModal.classList.contains('hidden')) {
    timerModal.classList.add('hidden');
  } else if (!milestoneModal.classList.contains('hidden')) {
    milestoneModal.classList.add('hidden');
  } else if (leftSidebarEl.classList.contains('open') || rightSidebarEl.classList.contains('open')) {
    closeDrawers();
  }
});

function renderAll() {
  cancelCountdownEdit();
  const active = getActiveTimer();
  titleEl.textContent = active.title;
  renderHistory();
  renderMilestones();
  updateTick();
}

// Auto-reset expired overtime timers only when closing/reloading/loading the page
window.addEventListener('beforeunload', resetExpiredTimers);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renderAll();
});

// Boot
resetExpiredTimers();
renderAll();
updateClock();

setInterval(() => {
  updateClock();
  updateTick();
}, 250);