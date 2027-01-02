import { RECIPIENT_NAMES_SOURCE } from './recipient-names.js';
import { SHOP_CLIENT_SOURCE } from './shop-client.js';
import { MISSION_CLIENT_SOURCE } from './mission-client.js';
import { RECOVERY_CLIENT_SOURCE } from './recovery-client.js';

export const CLIENT_SCRIPT = `
(() => {
  ${RECIPIENT_NAMES_SOURCE}
  const root = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  const modalRoot = document.getElementById('modal-root');

  const esc = (s) =>
    String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  /* Expressive duotone Risograph ink & wash SVG icons (explicit width & height) */
  const ICONS = {
    gift: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2.2" fill="#E0353B" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><rect x="3" y="7" width="18" height="3.8" rx="1.2" fill="#FFD447" fill-opacity="0.4" stroke="currentColor" stroke-width="1.85"/><path d="M12 7v13" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M12 7c-1.5-2.6-4.4-3.2-4.6-1.5-.2 1.3 2 1.6 4.6 1.5Zm0 0c1.5-2.6 4.4-3.2 4.6-1.5.2 1.3-2 1.6-4.6 1.5Z" fill="#FFD447" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/></svg>',
    tree: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l4.5 6h-2.2l3.8 5.2h-2.4l3.3 4.8H5l3.3-4.8H5.9L9.7 9H7.5L12 3Z" fill="#0E6B4B" fill-opacity="0.2" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 19v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    crown: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 17.5L5.5 8l4.5 4.2L12 6l2 6.2L18.5 8l2 9.5h-17Z" fill="#FFD447" fill-opacity="0.55" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    snowflake: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 5.2L12 7.5l2.5-2.3M9.5 18.8L12 16.5l2.5 2.3M5 10.5l2.2-.8-.6-2.3M19 13.5l-2.2.8.6 2.3M19 10.5l-2.2-.8.6-2.3M5 13.5l2.2.8-.6 2.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bellOn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4.5 2 6 2 6H4.5s2-1.5 2-6Z" fill="#FFD447" fill-opacity="0.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    bellOff: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4.5 2 6 2 6H4.5s2-1.5 2-6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 4L3.5 11.2l6.2 2.8L18 8.2l-5.8 7.5 3.6 4.6L21 4Z" fill="#FFD447" fill-opacity="0.45" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/></svg>',
    trophy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 5h10v5.5a5 5 0 0 1-10 0V5Z" fill="#FFD447" fill-opacity="0.5" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M7 7H4.5a2 2 0 0 0-1.9 2.3c.3 1.7 1.7 2.7 4.4 2.7M17 7h2.5a2 2 0 0 1 1.9 2.3c-.3 1.7-1.7 2.7-4.4 2.7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M12 15.5V19M8 20h8" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9.5" cy="8.5" r="3.4" fill="#2254C5" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M3.5 19.5c.6-3.2 2.9-5 6-5s5.4 1.8 6 5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="16.8" cy="9.5" r="2.5" stroke="currentColor" stroke-width="1.7"/><path d="M17.5 14.8c1.9.4 3.2 1.8 3.6 4.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    sliders: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 17h16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="9" cy="7" r="2.7" fill="#FFD447" stroke="currentColor" stroke-width="1.8"/><circle cx="15.5" cy="17" r="2.7" fill="#2254C5" fill-opacity="0.28" stroke="currentColor" stroke-width="1.8"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5" stroke="currentColor" stroke-width="1.85"/><path d="M15.8 15.8L20.5 20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>',
    eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12s3.5-5.5 9-5.5 9 5.5 9 5.5-3.5 5.5-9 5.5S3 12 3 12Z" stroke="currentColor" stroke-width="1.8"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
    logout: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M15.5 8l4 4-4 4M9.5 12h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    upload: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M12 15V4.5M8 8.5L12 4l4 4.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#0E6B4B" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 12.4l2.4 2.5 5-5.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFD447" fill-opacity="0.4" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v4.5M12 16v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    sparkles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11 3l1.7 5.3L18 10l-5.3 1.7L11 17l-1.7-5.3L4 10l5.3-1.7L11 3Z" fill="#FFD447" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" fill="#E0353B" fill-opacity="0.45" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5l7 2.8v5.5c0 4.8-3 7.8-7 9.2-4-1.4-7-4.4-7-9.2V6.3l7-2.8Z" fill="#2254C5" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 12l1.8 1.8 3.6-3.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    board: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 13v-2M12 13V8.5M16.5 13v-3.5M8 20h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M12 4v11M8 11.5l4 4 4-4" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 7h15M9.5 4h5M7.5 7l.8 11.5A1.8 1.8 0 0 0 10.1 20h3.8a1.8 1.8 0 0 0 1.8-1.5L16.5 7" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 11v5M13.5 11v5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    chev: '<svg class="drawer-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  let last = null;
  let busy = false;
  let returning = false;
  let retry = null;
  let timer = null;
  let pending = {};
  let limit = 100;
  let currentTab = '';
  let nameReviewNotes = [];
  let nameDeclaredCount = null;
  const openDrawers = new Set(['goal']);

  const QUICK_AMOUNTS = [1, 5, 10, 20];

  ${SHOP_CLIENT_SOURCE}
  ${MISSION_CLIENT_SOURCE}
  ${RECOVERY_CLIENT_SOURCE}

  function snowActive() {
    return typeof window.xmasSnow?.isOn === 'function' ? window.xmasSnow.isOn() : true;
  }

  function soundActive() {
    return typeof window.xmasSound?.isOn === 'function' ? window.xmasSound.isOn() : true;
  }

  function note(msg, tone = 'info') {
    clearTimeout(timer);
    if (!msg) {
      toastEl.innerHTML = '';
      return;
    }
    const icon =
      tone === 'celebrate'
        ? ICONS.sparkles
        : tone === 'error'
          ? ICONS.alert
          : tone === 'ok'
            ? ICONS.check
            : ICONS.gift;
    toastEl.innerHTML =
      '<div class="toast-pill is-' + esc(tone) + '">' + icon + '<span>' + esc(msg) + '</span></div>';
    timer = setTimeout(() => {
      toastEl.innerHTML = '';
    }, 4200);
  }

  async function request(payload) {
    const res = await fetch('/api', {
      signal: AbortSignal.timeout?.(15000),
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  }

  function stamp(t) {
    return new Date(t).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
  }

  const chosen = () => Array.from(document.querySelectorAll('.choices input:checked'));
  function selection() {
    const el = document.getElementById('selected');
    if (el) el.textContent = '받는 사람 ' + chosen().length + '명';
    const sa = document.getElementById('selectAll');
    if (sa) {
      const visible = Array.from(document.querySelectorAll('.choices label:not([hidden]) input'));
      sa.textContent = visible.length && visible.every((x) => x.checked) ? '선택 해제' : '전체 선택';
    }
  }

  function applyNameList(requireInput = false) {
    const input = document.getElementById('give-names');
    const feedback = document.getElementById('name-feedback');
    const raw = input?.value || '';
    if (!raw.trim()) {
      if (!requireInput) return true;
      if (feedback) feedback.textContent = '선택할 이름을 입력해 주세요.';
      input?.focus();
      return false;
    }
    const labels = Array.from(document.querySelectorAll('.choices label'));
    const members = labels.map((label) => {
      const box = label.querySelector('input[name="recipient"]');
      return { id: box.value, name: label.querySelector('span').textContent, disabled: box.disabled };
    });
    // Include the sender in matching even though self-awards are disabled. This
    // prevents a short name from accidentally matching another same-name member.
    if (last && !last.admin && last.canGive) {
      const self = last.users.find((member) => member.name === last.name);
      if (self && !members.some((member) => member.id === self.id)) members.push({ id: self.id, name: self.name, disabled: true });
    }
    const result = resolveRecipientNames(raw, members);
    const shortList = (items) => items.slice(0, 6).join(', ') + (items.length > 6 ? ' 외 ' + (items.length - 6) + '명' : '');
    const errors = [];
    if (!result.count && !result.review.length) errors.push('선택할 이름을 입력해 주세요');
    if (result.count > 150) errors.push('한 번에 최대 150명까지 선택할 수 있어요');
    if (result.missing.length) errors.push('명단에서 찾지 못한 이름: ' + shortList(result.missing));
    if (result.ambiguous.length) errors.push('이름 확인 필요: ' + shortList(result.ambiguousDetails.map((item) => item.name + ' (' + item.candidates.join(', ') + ')')));
    if (result.unavailable.length) errors.push('선택할 수 없는 이름(본인 지급 제한 등): ' + shortList(result.unavailable));
    if (errors.length) {
      if (feedback) { feedback.className = 'name-feedback is-error'; feedback.textContent = errors.join(' · '); }
      input.focus();
      note('입력한 이름을 확인해 주세요.', 'error');
      return false;
    }
    const ids = new Set(result.ids);
    for (const label of labels) {
      const box = label.querySelector('input[name="recipient"]');
      if (ids.has(box.value) && !box.disabled) box.checked = true;
    }
    if (result.header?.onePer) {
      const amount = document.getElementById('give-n');
      const reason = document.getElementById('give-msg');
      if (amount && !amount.value) amount.value = '1';
      if (reason && !reason.value.trim()) reason.value = result.header.label;
    }
    if (result.header?.expected != null) nameDeclaredCount = result.header.expected;
    for (const item of result.review) {
      if (!nameReviewNotes.some((previous) => previous.name === item.name && previous.note === item.note)) nameReviewNotes.push(item);
    }
    selection();
    input.value = '';
    if (feedback) {
      const mismatch = nameDeclaredCount != null && nameDeclaredCount !== chosen().length;
      feedback.className = 'name-feedback ' + (result.review.length || mismatch ? 'is-warning' : 'is-ok');
      feedback.textContent = result.ids.length + '명을 선택했어요. 현재 총 ' + chosen().length + '명' +
        (nameDeclaredCount != null ? ' · 원문 ' + nameDeclaredCount + '명' : '') +
        (result.duplicates ? ' · 중복 입력 ' + result.duplicates + '건 제외' : '') +
        (result.review.length ? ' · 확인 필요(자동 선택 안 됨): ' + result.review.map((item) => item.name + ' — ' + item.note).join(', ') : '') +
        (mismatch ? ' · 원문과 선택 인원이 달라요.' : '');
    }
    if (result.review.length) note('확인이 필요한 메모가 있어요. 선택된 이름을 확인해 주세요.', 'info');
    return true;
  }

  function syncFxTopbar() {
    const snowOn = snowActive();
    const soundOn = soundActive();
    for (const btn of document.querySelectorAll('[data-action="toggle-snow"]')) {
      btn.className = 'icon-btn' + (snowOn ? ' is-active-fx' : ' is-muted');
    }
    for (const btn of document.querySelectorAll('[data-action="toggle-sound"]')) {
      btn.className = 'icon-btn' + (soundOn ? ' is-active-fx' : ' is-muted');
      btn.innerHTML = soundOn ? ICONS.bellOn : ICONS.bellOff;
    }
  }

  function fieldHtml({ name, label, type = 'text', hint = '', extra = '', isPw = false, labelId = '' }) {
    const fid = 'f-' + esc(name) + '-' + Math.random().toString(36).slice(2, 6);
    return (
      '<div class="field">' +
      '<label class="field-label" for="' + fid + '"><span' + (labelId ? ' id="' + esc(labelId) + '"' : '') + '>' + label + '</span>' +
      (hint ? '<span class="field-hint">' + esc(hint) + '</span>' : '') +
      '</label>' +
      '<div class="input-wrap">' +
      '<input id="' + fid + '" class="input' + (isPw ? ' has-toggle' : '') + '" required name="' + esc(name) + '" type="' + esc(type) + '" ' + extra + '>' +
      (isPw ? '<button type="button" class="pw-toggle" data-toggle-pw aria-label="비밀번호 보기">' + ICONS.eye + '</button>' : '') +
      '</div></div>'
    );
  }

  /* =========================================================
     MODALS (CONFIRM / VOID REASON)
     ========================================================= */
  function confirmModal({ title, subtitle = '', rows = [], confirmLabel = '확인', cancelLabel = '취소', confirmClass = 'btn-berry', illus = '/assets/xmas-gift.webp', promptLabel = '', promptPlaceholder = '' }) {
    if (modalRoot.innerHTML) return Promise.resolve(promptLabel ? null : false);
    return new Promise((resolve) => {
      const prevFocus = document.activeElement;
      const rowsHtml = rows
        .map((r) => '<div class="modal-row"><span>' + esc(r.label) + '</span><strong' + (r.scroll ? ' class="modal-list" tabindex="0"' : '') + '>' + esc(r.value) + '</strong></div>')
        .join('');
      const promptHtml = promptLabel
        ? '<div class="field" style="margin-bottom:14px"><label class="field-label" for="modal-prompt-input"><span>' + esc(promptLabel) + '</span></label><input id="modal-prompt-input" class="input" maxlength="120" placeholder="' + esc(promptPlaceholder) + '" required></div>'
        : '';

      modalRoot.innerHTML =
        '<div class="modal-backdrop" data-modal-close="1">' +
        '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
        '<img class="modal-illus" src="' + esc(illus) + '" alt="" width="84" height="84">' +
        '<h3 class="modal-title" id="modal-title">' + esc(title) + '</h3>' +
        (subtitle ? '<p class="modal-sub">' + esc(subtitle) + '</p>' : '') +
        (rowsHtml ? '<div class="modal-summary">' + rowsHtml + '</div>' : '') +
        promptHtml +
        '<div class="modal-actions">' +
        '<button type="button" class="btn btn-secondary" data-modal-close="1">' + esc(cancelLabel) + '</button>' +
        '<button type="button" class="btn ' + confirmClass + '" data-modal-confirm="1">' + esc(confirmLabel) + '</button>' +
        '</div></div></div>';

      const promptInput = document.getElementById('modal-prompt-input');
      const confirmBtn = modalRoot.querySelector('[data-modal-confirm]');
      (promptInput || confirmBtn)?.focus();

      function cleanup(val) {
        document.removeEventListener('keydown', onKey);
        modalRoot.removeEventListener('click', onClick);
        modalRoot.innerHTML = '';
        if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
        resolve(val);
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          cleanup(promptLabel ? null : false);
        } else if (e.key === 'Enter' && promptInput && document.activeElement === promptInput) {
          e.preventDefault();
          confirmBtn?.click();
        }
      }

      function onClick(e) {
        if (e.target.closest('[data-modal-confirm]')) {
          if (promptInput) {
            const val = promptInput.value.trim();
            if (!val) {
              promptInput.focus();
              return note('사유를 입력해 주세요.', 'error');
            }
            cleanup(val);
          } else {
            cleanup(true);
          }
        } else if (e.target.closest('[data-modal-close]') && (e.target.matches('[data-modal-close]') || e.target.closest('button'))) {
          cleanup(promptLabel ? null : false);
        }
      }

      document.addEventListener('keydown', onKey);
      modalRoot.addEventListener('click', onClick);
    });
  }

  /* =========================================================
     1. AUTH POSTER SCREENS
     ========================================================= */
  function syncLogin() {
    const form = document.getElementById('login');
    if (!form) return;
    const isAdmin = form.elements.name.value.trim() === 'admin';
    const label = document.getElementById('credentialLabel');
    const hint = document.getElementById('birthHint');
    const intro = document.getElementById('loginIntro');
    const btn = document.getElementById('loginSubmitBtn');
    const pInput = form.elements.p;
    const title = isAdmin ? '관리자 비밀번호' : '간편 비밀번호 (숫자 4자리)';
    if (label && label.textContent !== title) label.textContent = title;
    if (pInput) {
      const nextMode = isAdmin ? 'text' : 'numeric';
      const nextPh = isAdmin ? '관리자 비밀번호 입력' : '숫자 4자리 (첫 로그인은 생일 4자리)';
      if (pInput.inputMode !== nextMode) pInput.inputMode = nextMode;
      if (pInput.placeholder !== nextPh) pInput.placeholder = nextPh;
    }
    if (hint) hint.hidden = isAdmin;
    if (intro) intro.hidden = isAdmin;
    if (btn) {
      const nextCls = isAdmin ? 'btn btn-berry' : 'btn btn-ink';
      const nextTxt = isAdmin ? '관리자 로그인' : '내 지갑 열기';
      if (btn.className !== nextCls) btn.className = nextCls;
      if (btn.textContent !== nextTxt) btn.textContent = nextTxt;
    }
  }

  function screen(page = 'member') {
    if (page !== 'activate') pending = {};
    root.className = 'app-shell is-auth';

    const posterHeader =
      '<div class="auth-stage">' +
      '<img class="auth-art" src="/assets/xmas-coin.webp" alt="" width="132" height="132">' +
      '<div class="auth-eyebrow">전도4부 · 2026 CHRISTMAS</div>' +
      '<h1>달란트 지갑</h1>' +
      '<p>TALENT WALLET · 성탄절 에디션</p>' +
      '</div>';

    const boardFooter =
      '<a class="board-link-card" href="/board">' +
      '<span style="display:inline-flex;align-items:center;gap:8px">' + ICONS.board + '<span>순위 · 지급 현황 보기</span></span>' +
      '<span>↗</span></a>';

    if (page === 'waiting') {
      root.innerHTML =
        '<div class="auth-card">' +
        posterHeader +
        '<div class="auth-body">' +
        '<div class="auth-head"><h2>지갑을 준비하고 있어요</h2><p>관리자가 부서 등록을 마친 뒤 로그인할 수 있어요.</p></div>' +
        '<button type="button" class="btn btn-ink" data-action="retry-view">' + ICONS.sparkles + '<span>다시 확인하기</span></button>' +
        '<div class="auth-alt">' +
        '<button type="button" class="btn btn-ghost" data-screen="setup">' + ICONS.shield + '<span>관리자 최초 설정</span></button>' +
        '</div></div></div>' +
        boardFooter;
      return;
    }

    const first = page === 'setup';
    const set = page === 'activate';
    const recover = page === 'recover';
    const title = first ? '관리자 최초 설정' : set ? '간편 비밀번호 4자리 설정' : recover ? '비밀번호 찾기' : '로그인';
    const desc = first
      ? '관리자만 한 번 설정해 주세요. Cloudflare에 저장한 SETUP_KEY를 입력하세요.'
      : set
        ? '앞으로 로그인에 쓸 숫자 4자리만 정해 주세요. (생일과 다른 숫자)'
        : recover
          ? '부서원 계정에서 번호를 등록한 기기·브라우저로 새 비밀번호를 정해 주세요.'
        : '아이디에 본인 실명을 입력해 주세요.';

    const nm = fieldHtml({
      name: 'name',
      label: '실명 아이디',
      hint: '닉네임 불가',
      extra: 'autocomplete="username" maxlength="30" placeholder="예) 김민수"'
    });

    const twice =
      fieldHtml({
        name: 'confirm',
        label: '본인 실명 다시 입력',
        extra: 'maxlength="30" placeholder="실명을 한 번 더 입력" autocomplete="off"'
      }) +
      fieldHtml({
        name: 'p',
        label: '새 비밀번호 · 10자 이상',
        type: 'password',
        isPw: true,
        hint: '10~128자',
        extra: 'minlength="10" maxlength="128" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="10자 이상 입력"'
      }) +
      fieldHtml({
        name: 'repeat',
        label: '새 비밀번호 다시 입력',
        type: 'password',
        isPw: true,
        extra: 'maxlength="128" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="한 번 더 입력"'
      }) +
      '<label class="check-row"><input type="checkbox" id="showBoth"><span>새 비밀번호 두 칸 보기</span></label>' +
      '<div class="status-note" id="match" role="status">' +
      ICONS.alert +
      '<span>새 비밀번호를 두 번 입력해 주세요.</span></div>';

    const pinSetupFields =
      '<input type="hidden" name="confirm" value="' + esc(pending.name) + '">' +
      fieldHtml({
        name: 'p',
        label: '새 간편 비밀번호 · 숫자 4자리',
        type: 'password',
        isPw: true,
        hint: '생일 제외',
        extra: 'inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" placeholder="숫자 4자리 입력"'
      }) +
      fieldHtml({
        name: 'repeat',
        label: '4자리 다시 입력',
        type: 'password',
        isPw: true,
        extra: 'inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" placeholder="같은 숫자 4자리 입력"'
      }) +
      '<label class="check-row"><input type="checkbox" id="showBoth"><span>4자리 번호 두 칸 보기</span></label>' +
      '<div class="status-note" id="match" role="status">' +
      ICONS.alert +
      '<span>사용할 숫자 4자리를 두 번 입력해 주세요.</span></div>';

    const stepTrack = set
      ? '<div class="step-track"><span class="step-chip is-done">✓ 본인 확인</span><span class="step-dots" aria-hidden="true"></span><span class="step-chip is-active">2. 간편 번호 설정</span></div>' +
        '<div class="identity-banner">' + ICONS.check + '<span><strong>' + esc(pending.name) + '</strong>님 본인이 맞으신가요?</span></div>'
      : '';

    let fields = '';
    if (recover) {
      fields = fieldHtml({ name:'name', label:'실명 아이디', extra:'autocomplete="username" maxlength="30" placeholder="등록한 본인 실명"' }) +
        fieldHtml({ name:'phone', label:'등록한 휴대폰 번호', type:'tel', extra:'inputmode="tel" autocomplete="tel" maxlength="13" placeholder="01012345678"' }) +
        '<p class="panel-sub">문자는 발송되지 않아요. 미리 번호를 등록한 기기·브라우저에서 90일 동안 가능해요. 등록한 기기를 쓸 수 없거나 브라우저 데이터를 지웠다면 관리자에게 요청해 주세요.</p>' + pinSetupFields;
    } else if (set) {
      fields = pinSetupFields;
    } else if (first) {
      fields =
        nm +
        fieldHtml({
          name: 'code',
          label: '관리자 설정 코드 (SETUP_KEY)',
          type: 'password',
          isPw: true,
          extra: 'autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="설정 키 입력"'
        }) +
        twice;
    } else {
      fields =
        fieldHtml({
          name: 'name',
          label: '아이디',
          extra: 'autocomplete="username" autocapitalize="none" autocorrect="off" maxlength="30" placeholder="본인 실명 (관리자는 admin)"'
        }) +
        fieldHtml({
          name: 'p',
          label: '간편 비밀번호 (숫자 4자리)',
          labelId: 'credentialLabel',
          type: 'password',
          isPw: true,
          extra: 'inputmode="numeric" autocomplete="current-password" aria-describedby="birthHint" placeholder="숫자 4자리 (첫 로그인은 생일 4자리)"'
        }) +
        '<div class="auth-hint-box" id="birthHint">' +
        '첫 로그인은 <b>생일 4자리</b>로 시작해요. (예: 2월 21일 → <b>0221</b>)<br>' +
        '이후엔 직접 정한 <b>숫자 4자리</b>로 바로 로그인해요.' +
        '</div>';
    }

    const submitLabel = first ? '관리자 계정 만들기' : set ? '4자리 비밀번호로 시작하기' : recover ? '새 비밀번호 저장' : '내 지갑 열기';

    root.innerHTML =
      '<div class="auth-card">' +
      posterHeader +
      '<div class="auth-body">' +
      stepTrack +
      '<div class="auth-head"><h2>' + esc(title) + '</h2><p id="loginIntro">' + esc(desc) + '</p></div>' +
      '<form id="' + esc(first || set || recover ? page : 'login') + '">' +
      fields +
      '<button class="btn btn-ink" id="' + (first || set || recover ? '' : 'loginSubmitBtn') + '" ' + (set || first || recover ? 'disabled' : '') + '>' + esc(submitLabel) + '</button>' +
      '</form>' +
      (first || set || recover
        ? '<div class="auth-alt"><button type="button" class="btn btn-ghost" data-screen="' + (first ? 'waiting' : 'member') + '">돌아가기</button></div>'
        : '<div class="auth-alt"><button type="button" class="btn btn-ghost" data-screen="recover">비밀번호 찾기</button></div>') +
      '</div></div>' +
      boardFooter;

    syncLogin();
  }

  /* =========================================================
     2. DOMAIN RENDER HELPERS (100% FEATURE PARITY)
     ========================================================= */
  function hallRows(d) {
    if (!d.hall || !d.hall.length) {
      return '<div class="empty-state">' + ICONS.trophy + '<span>아직 월별 집계 기록이 없어요.</span></div>';
    }
    return d.hall
      .map(
        (x) =>
          '<div class="list-row">' +
          '<div class="list-row-copy">' +
          '<div class="list-row-title">' + esc(x.date) + ' · ' + esc(x.names.join(', ')) + (x.current ? ' <span class="state-badge is-wait">집계 중</span>' : '') + '</div>' +
          '</div>' +
          '<span class="amount-pill nowrap">' + x.score.toLocaleString('ko-KR') + ' ' + esc(d.unit) + '</span>' +
          '</div>'
      )
      .join('');
  }

  function records(d) {
    if (!d.logs.length) {
      return (
        '<div class="empty-state">' +
        '<img class="empty-illus" src="/assets/xmas-gift.webp" alt="" width="92" height="92">' +
        '<div>아직 지급 내역이 없어요.</div>' +
        '</div>'
      );
    }
    const items = d.logs
      .slice(0, limit)
      .map(
        (x) =>
          '<article class="feed-item' + (x.voided ? ' is-voided' : '') + '">' +
          '<div class="feed-main">' +
          '<div class="feed-icon" aria-hidden="true">' + ICONS.gift + '</div>' +
          '<div class="feed-copy">' +
          '<div class="feed-name">' + esc(x.name) + (x.msg ? ' · ' + esc(x.msg) : '') + '</div>' +
          '<div class="feed-time">' + esc(stamp(x.t)) + ' · ' + esc(x.actor || '관리자') + '</div>' +
          (x.voided ? '<div class="feed-msg" style="color:var(--red-deep)">취소됨 · ' + esc(x.voided.msg) + '</div>' : '') +
          '</div></div>' +
          '<div class="feed-right">' +
          '<span class="amount-pill nowrap' + (x.voided ? ' is-void' : '') + '">' + (x.voided ? '취소 ' : '+') + x.n.toLocaleString('ko-KR') + ' ' + esc(d.unit) + '</span>' +
          (d.admin && !x.voided ? '<button type="button" class="btn-sm is-berry" data-op="void" data-id="' + esc(x.ref) + '">지급 취소</button>' : '') +
          '</div></article>'
      )
      .join('');
    return (
      items +
      (d.logs.length > limit
        ? '<button type="button" class="btn btn-secondary" style="margin-top:10px" id="loadMore">이전 지급 100건 더 보기</button>'
        : '')
    );
  }

  function givePanel(d) {
    const paused = !d.admin && !d.staffGivingEnabled;
    const list = d.users
      .filter((x) => d.admin || x.name !== d.name)
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    return (
      '<section class="panel anim-in d2">' +
      '<div class="panel-head">' +
      '<div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.gift + '<span>' + esc(d.unit) + ' 지급</span></h2></div>' +
      '<span class="count-pill">' + list.length + '명</span>' +
      '</div>' +
      (paused ? '<p class="status-note is-err">관리자가 직분자의 달란트 지급을 잠시 중단했어요.</p>' : '') +
      '<form id="give">' +
      '<div class="field name-batch">' +
      '<label class="field-label" for="give-names"><span>이름으로 여러 명 선택</span><span class="field-hint">선택 사항</span></label>' +
      '<textarea id="give-names" class="input name-batch-input" rows="3" placeholder="예) 홍길동, 김사랑, 이은혜" aria-describedby="name-batch-help name-feedback"></textarea>' +
      '<p id="name-batch-help" class="name-batch-help">카톡 명단을 그대로 붙여넣어도 돼요. 성을 뺀 이름은 한 사람으로 확인될 때 선택해요.</p>' +
      '<p class="name-batch-help">1~3부예배 명단은 사유와 1인당 1달란트가 기본 입력돼요. 직접 바꿀 수 있어요.</p>' +
      '<button type="button" class="btn-sm is-pine name-batch-button" id="applyNames">이름으로 선택</button>' +
      '<p id="name-feedback" class="name-feedback" role="status" aria-live="polite"></p>' +
      '</div>' +
      '<div class="field">' +
      '<div class="give-sel-bar"><b id="selected">받는 사람 0명</b><button type="button" class="btn-sm is-pine" id="selectAll">전체 선택</button></div>' +
      '<div class="search-box">' + ICONS.search + '<input type="search" id="search" class="input" placeholder="이름 검색…" aria-label="수신자 검색"></div>' +
      '<div class="choices">' +
      list
        .map((x) => '<label><input type="checkbox" name="recipient" value="' + esc(x.id) + '"><span class="recipient-name">' + esc(x.name) + '</span>' + (x.staff ? '<small class="recipient-role">' + esc(x.staff) + '</small>' : '') + '</label>')
        .join('') +
      '</div>' +
      (list.length ? '' : '<p class="panel-sub">지급할 수 있는 부서원이 아직 없어요.</p>') +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label"><span>지급 사유 빠른 선택</span><span class="field-hint">누르면 수량도 채워져요</span></label>' +
      '<div class="chip-row">' +
      d.presets
        .map((x, i) => '<button type="button" class="chip" data-preset="' + i + '">' + esc(x.label) + ' +' + x.n + '</button>')
        .join('') +
      '</div></div>' +
      '<div class="field">' +
      '<label class="field-label" for="give-n"><span>1인당 수량</span><span class="field-hint">1 ~ 99,999</span></label>' +
      '<div class="amount-stepper">' +
      '<button type="button" class="step-btn" data-step="-1" aria-label="수량 1 줄이기">−</button>' +
      '<input id="give-n" class="input amount-input" name="n" type="number" inputmode="numeric" step="1" min="1" max="99999" required placeholder="0">' +
      '<button type="button" class="step-btn" data-step="1" aria-label="수량 1 늘리기">+</button>' +
      '</div>' +
      '<div class="chip-row">' +
      QUICK_AMOUNTS.map((x) => '<button type="button" class="chip is-gold" data-amount="' + x + '">+' + x + ' ' + esc(d.unit) + '</button>').join('') +
      '</div></div>' +
      '<div class="field">' +
      '<label class="field-label" for="give-msg"><span>지급 사유 또는 메시지</span></label>' +
      '<input id="give-msg" class="input" name="msg" maxlength="120" placeholder="함께 전할 메시지를 적어 보세요">' +
      '</div>' +
      '<button class="btn btn-berry"' + (list.length && !paused ? '' : ' disabled') + '>' + ICONS.send + '<span>지급하기</span></button>' +
      '</form></section>'
    );
  }

  function perksPanels(d) {
    const u = esc(d.unit);
    const pendingCount = d.orders.filter((x) => x.state === '신청').length;
    const shopIcons = [ICONS.gift, ICONS.sparkles, ICONS.trophy, ICONS.tree];
    const shopHtml = !d.admin
      ? '<section class="panel anim-in d2">' +
        '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.gift + '<span>보상 상점</span></h2></div><span class="count-pill is-gold nowrap">내 잔액 ' + d.bal.toLocaleString('ko-KR') + ' ' + u + '</span></div>' +
        (d.items.length
          ? '<div class="shop-grid">' +
            d.items
              .map((x, idx) => {
                const ok = d.bal >= x.n;
                const diff = x.n - d.bal;
                return (
                  '<article class="shop-card">' +
                  '<div class="shop-art sw-' + (idx % 4) + '" aria-hidden="true">' + shopIcons[idx % 4] + '</div>' +
                  '<div class="shop-body">' +
                  '<div class="shop-name">' + esc(x.label) + '</div>' +
                  '<div class="shop-price nowrap">' + x.n.toLocaleString('ko-KR') + ' ' + u + '</div>' +
                  '<button type="button" class="shop-cta ' + (ok ? 'is-ready' : 'is-short') + '" data-op="redeem" data-id="' + esc(x.id) + '"' + (ok ? '' : ' disabled') + '>' +
                  (ok ? '교환 신청' : diff.toLocaleString('ko-KR') + '개 더 필요') +
                  '</button></div></article>'
                );
              })
              .join('') +
            '</div>'
          : '<div class="empty-state">아직 등록된 상품이 없어요.</div>') +
        '</section>'
      : '';

    const ordersHtml =
      '<section class="panel anim-in d2">' +
      '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.sparkles + '<span>교환 내역</span></h2></div><span class="count-pill' + (pendingCount ? ' is-berry' : '') + '">대기 ' + pendingCount + '건</span></div>' +
      '<div class="list-stack">' +
      (d.orders.length
        ? d.orders
            .map((x) => {
              const cls = x.state === '전달 완료' ? 'is-done' : x.state === '환불' ? 'is-refund' : 'is-wait';
              return (
                '<div class="list-row">' +
                '<div class="list-row-copy">' +
                '<div class="list-row-title">' + esc(x.name) + ' · ' + esc(x.label) + ' <span class="nowrap">(−' + x.n.toLocaleString('ko-KR') + ')</span></div>' +
                '<div class="list-row-meta">' + esc(stamp(x.t)) + ' <span class="state-badge ' + cls + '">' + esc(x.state) + '</span></div>' +
                '</div>' +
                (d.admin && x.state === '신청'
                  ? '<div class="list-row-actions">' +
                    '<button type="button" class="btn-sm is-pine" data-op="fulfill" data-id="' + esc(x.id) + '">전달 완료</button>' +
                    '<button type="button" class="btn-sm is-berry" data-op="refund" data-id="' + esc(x.id) + '">환불</button>' +
                    '</div>'
                  : '') +
                '</div>'
              );
            })
            .join('')
        : '<div class="empty-state">교환 내역이 없어요.</div>') +
      '</div></section>';

    const fameHtml = d.showHall
      ? '<section class="panel anim-in d3">' +
        '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.trophy + '<span>명예의 전당</span></h2></div></div>' +
        '<p class="panel-sub" style="margin-top:-6px">월별 순지급액 기준 · 이번 달은 실시간 집계 중이에요.</p>' +
        '<div class="list-stack" id="fame">' + hallRows(d) + '</div></section>'
      : '';

    const tiers = [
      ['새싹', 0],
      ['열정', 30],
      ['충성', 100],
      ['마스터', 300]
    ];
    const titleHtml = !d.admin
      ? '<section class="panel anim-in d3">' +
        '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.crown + '<span>내 칭호 · ' + esc(d.title) + '</span></h2></div><span class="count-pill is-gold nowrap">누적 ' + d.earned.toLocaleString('ko-KR') + ' ' + u + '</span></div>' +
        '<div class="title-tiers">' +
        tiers
          .map(([label, min], i) => {
            const nextMin = tiers[i + 1]?.[1] ?? Infinity;
            const isCur = d.earned >= min && d.earned < nextMin;
            const isDone = d.earned >= nextMin;
            return '<div class="tier-pill' + (isCur ? ' is-current' : isDone ? ' is-reached' : '') + '"><b>' + esc(label) + '</b><span>' + min + '+</span></div>';
          })
          .join('') +
        '</div>' +
        '<p class="panel-sub" style="margin-bottom:0">상품 교환은 칭호에 영향을 주지 않아요.</p>' +
        '</section>'
      : '';

    return shopHtml + shopPostsPanel(d) + ordersHtml + titleHtml + fameHtml;
  }

  function ranksPanelHtml(d) {
    return (
      '<section class="panel anim-in d2">' +
      '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.trophy + '<span>실시간 순위</span></h2></div><span class="count-pill">' + d.users.length + '명</span></div>' +
      '<div id="liveRanks"></div>' +
      '</section>'
    );
  }

  function catalogForm(d, kind) {
    const isItem = kind === 'item';
    const arr = isItem ? d.items : d.presets;
    return (
      '<form id="' + kind + '">' +
      fieldHtml({ name: 'msg', label: isItem ? '상품명' : '지급 사유', extra: 'maxlength="32" placeholder="' + (isItem ? '예) 아메리카노' : '예) 성경 읽기') + '"' }) +
      fieldHtml({ name: 'n', label: isItem ? '교환 가격' : '지급 수량', type: 'number', extra: 'min="1" max="99999" inputmode="numeric" placeholder="수량 입력"' }) +
      '<button class="btn btn-ink">저장</button>' +
      '</form>' +
      '<p class="panel-sub">같은 이름으로 저장하면 수량이 변경돼요.</p>' +
      '<div class="list-stack">' +
      (arr.length
        ? arr
            .map(
              (x) =>
                '<div class="list-row">' +
                '<div class="list-row-copy"><div class="list-row-title">' + esc(x.label) + ' · <span class="nowrap">' + x.n.toLocaleString('ko-KR') + '</span></div></div>' +
                '<button type="button" class="btn-sm is-berry" data-op="remove" data-id="' + esc(x.id) + '" data-kind="' + kind + '">삭제</button>' +
                '</div>'
            )
            .join('')
        : '<div class="empty-state">등록된 항목이 없어요.</div>') +
      '</div>'
    );
  }

  function drawer(key, icon, title, meta, bodyHtml) {
    return (
      '<details class="tool-drawer" data-drawer="' + esc(key) + '"' + (openDrawers.has(key) ? ' open' : '') + '>' +
      '<summary><span class="drawer-left">' + icon + '<span>' + esc(title) + '</span></span>' +
      '<span class="drawer-right">' + (meta ? '<span class="drawer-meta">' + esc(meta) + '</span>' : '') + ICONS.chev + '</span></summary>' +
      '<div class="drawer-body">' + bodyHtml + '</div></details>'
    );
  }

  function membersTabHtml(d, opts, justImported) {
    const staffList = d.users.filter((x) => x.staff);
    const visibilityOpts = [...d.users].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      .map((x) => '<option value="' + esc(x.id) + '">' + esc(x.name) + (x.adminOnly ? ' · 비공개' : '') + '</option>').join('');
    return (
      '<section class="panel anim-in d2">' +
      '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.users + '<span>부서원 개별 등록</span></h2></div><span class="count-pill">' + d.users.length + '명</span></div>' +
      '<form id="add">' +
      fieldHtml({ name: 'name', label: '실명 아이디', extra: 'autocomplete="off" maxlength="30" placeholder="예) 김민수"' }) +
      fieldHtml({
        name: 'pin',
        label: '생일 4자리',
        type: 'password',
        isPw: true,
        hint: '월일 4자리',
        extra: 'inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="2월 21일 → 0221" autocomplete="off"'
      }) +
      '<button class="btn btn-pine">' + ICONS.users + '<span>부서원 등록</span></button>' +
      '</form></section>' +
      drawer(
        'import',
        ICONS.upload,
        '명단 일괄 등록 (.json)',
        justImported ? d.issued + '명 완료' : '일괄 업로드',
        '<label class="dropzone" id="roster-drop">' +
          '<input type="file" accept=".json" id="roster">' +
          '<div class="dropzone-icon">' + ICONS.upload + '</div>' +
          '<strong>생일 인증용 JSON 파일 선택</strong>' +
          '<span>이미 설정한 비밀번호는 유지돼요.</span>' +
          '</label>' +
          (justImported ? '<p class="panel-sub" style="color:var(--green);font-weight:700;margin-bottom:0">' + d.issued + '명 등록 완료</p>' : '')
      ) +
      '<section class="panel anim-in d3">' +
      '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.shield + '<span>권한 및 비밀번호 관리</span></h2></div><span class="count-pill">운영진 ' + staffList.length + '명</span></div>' +
      '<p class="panel-sub" style="margin-top:-6px">부장·조장·헬퍼도 달란트를 받을 수 있고, 다른 부서원에게 지급할 수 있어요. 로그인 설정을 마친 부서원에게 직급을 지정해 주세요.</p>' +
      '<form id="role">' +
      '<div class="field"><label class="field-label" for="role-id"><span>부서원</span></label><select id="role-id" class="select" name="id" required><option value="">선택</option>' + opts + '</select></div>' +
      '<div class="field"><label class="field-label" for="role-val"><span>권한</span></label><select id="role-val" class="select" name="role"><option value="">부서원 (지급 권한 없음)</option><option>부장</option><option>조장</option><option>헬퍼</option></select></div>' +
      '<button class="btn btn-ink">권한 변경</button>' +
      '</form>' +
      (staffList.length
        ? '<div class="staff-tags">' + staffList.map((x) => '<span class="staff-chip">' + esc(x.name) + ' · ' + esc(x.staff) + '</span>').join('') + '</div>'
        : '') +
      '<hr class="form-divider">' +
      '<form id="reset">' +
      '<div class="field"><label class="field-label" for="reset-id"><span>비밀번호 초기화 대상</span></label><select id="reset-id" class="select" name="id" required><option value="">선택</option>' + opts + '</select></div>' +
      '<div class="field">' +
      '<label class="field-label" for="reset-pin"><span>생일 4자리 (선택)</span><span class="field-hint">월일 4자리</span></label>' +
      '<div class="input-wrap">' +
      '<input id="reset-pin" class="input has-toggle" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="등록된 생일 유지 시 비워두기" autocomplete="off">' +
      '<button type="button" class="pw-toggle" data-toggle-pw aria-label="비밀번호 보기">' + ICONS.eye + '</button>' +
      '</div></div>' +
      '<p class="panel-sub" id="reset-pin-hint" style="margin:-6px 0 12px">생일이 등록된 부서원은 비워두고 바로 초기화할 수 있어요.</p>' +
      '<button class="btn btn-berry">생일 4자리 로그인으로 초기화</button>' +
      '</form>' +
      '<p class="panel-sub" style="margin-top:10px;margin-bottom:0">초기화하면 모든 기기에서 로그아웃되고 지급 권한이 해제되며, 본인 생일 4자리로 다시 로그인할 수 있어요.</p>' +
      '</section>' +
      drawer(
        'memberVisibility', ICONS.shield, '부서원 공개 설정', '관리자만 설정',
        '<p class="panel-sub">비공개로 설정한 부서원은 관리자와 본인에게만 보여요. 다른 부서원의 순위와 지급 대상, 현황판에는 표시되지 않아요.</p>' +
        '<form id="memberVisibility"><div class="field"><label class="field-label" for="visibility-id"><span>부서원</span></label>' +
        '<select id="visibility-id" class="select" name="id" required><option value="">선택</option>' + visibilityOpts + '</select></div>' +
        '<div class="field"><label class="field-label" for="visibility-value"><span>공개 범위</span></label>' +
        '<select id="visibility-value" class="select" name="adminOnly" required><option value="">선택</option><option value="true">관리자와 본인만</option><option value="false">전체 공개</option></select></div>' +
        '<button class="btn btn-ink">공개 설정 저장</button></form>'
      ) +
      drawer(
        'memberDanger',
        ICONS.trash,
        '부서원 삭제 · 개인 기록 삭제',
        '주의',
        '<form id="clearUserLogs">' +
          '<div class="field"><label class="field-label" for="clear-user-id"><span>개인 기록 삭제 대상</span></label><select id="clear-user-id" class="select" name="id" required><option value="">선택</option>' +
          opts +
          '</select></div>' +
          '<p class="panel-sub" style="margin:-4px 0 12px">선택한 부서원의 지급·교환·인증 기록과 인증 사진을 삭제하고 잔액을 0으로 초기화해요. 계정과 비밀번호는 유지돼요.</p>' +
          '<button class="btn btn-secondary">선택한 부서원 기록 삭제</button>' +
          '</form>' +
          '<hr class="form-divider">' +
          '<form id="deleteUser">' +
          '<div class="field"><label class="field-label" for="delete-user-id"><span>부서원 영구 삭제 대상</span></label><select id="delete-user-id" class="select" name="id" required><option value="">선택</option>' +
          opts +
          '</select></div>' +
          '<p class="panel-sub" style="margin:-4px 0 12px">선택한 부서원 계정과 잔액, 지급·교환·인증 기록과 상점 글을 영구 삭제해요.</p>' +
          '<button class="btn btn-berry">부서원 영구 삭제</button>' +
          '</form>'
      )
    );
  }

  function settingsTabHtml(d) {
    const goal = d.goal || { target: 0, label: '' };
    return (
      drawer(
        'goal',
        ICONS.sparkles,
        '월간 공동 목표',
        goal.target ? goal.target.toLocaleString('ko-KR') + ' ' + d.unit : '꺼짐',
        '<form id="goal">' +
          fieldHtml({ name: 'n', label: '매월 목표 수량', type: 'number', extra: 'min="0" max="9999999" inputmode="numeric" value="' + goal.target + '"' }) +
          '<div class="field"><label class="field-label" for="goal-msg"><span>달성 보상</span></label><input id="goal-msg" class="input" name="msg" maxlength="60" placeholder="예) 부서 간식 파티" value="' + esc(goal.label) + '"></div>' +
          '<button class="btn btn-pine">목표 저장</button>' +
          '</form>' +
          '<p class="panel-sub" style="margin-top:10px;margin-bottom:0">매월 1일 한국 시간 기준으로 집계가 다시 시작돼요. 0으로 설정하면 숨겨요.</p>'
      ) +
      drawer(
        'missionSetup', ICONS.check, '미션 인증 관리', (d.missions || []).filter((m) => m.enabled).length + '개 진행 중',
        missionSettings(d)
      ) +
      drawer(
        'staffGiving', ICONS.send, '직분자 달란트 지급', d.staffGivingEnabled ? '지급 가능' : '일시 중단',
        '<p class="panel-sub">직분자의 지급을 잠시 중단하거나 다시 켤 수 있어요. 관리자는 계속 지급할 수 있어요.</p>' +
        '<button type="button" class="btn ' + (d.staffGivingEnabled ? 'btn-berry' : 'btn-pine') + '" data-op="staffGiving">' +
        (d.staffGivingEnabled ? '직분자 지급 중단' : '직분자 지급 다시 켜기') + '</button>'
      ) +
      drawer(
        'boardAnon',
        ICONS.board,
        '현황판 실명 공개',
        d.publicNames ? '익명 끄기 (실명 공개)' : '익명 켜짐',
        '<p class="panel-sub" style="margin-top:0">로그아웃 상태나 외부 화면에서 /board 현황판을 열 때 부서원 실명을 표시할지 설정해요.</p>' +
          '<button type="button" class="btn ' + (d.publicNames ? 'btn-berry' : 'btn-pine') + '" data-op="boardPublic">' +
          ICONS.board +
          '<span>' +
          (d.publicNames ? '익명 켜기 (비로그인 가리기)' : '익명 끄기 (현황판 실명 공개)') +
          '</span></button>'
      ) +
      drawer(
        'hallToggle',
        ICONS.trophy,
        '명예의 전당 (월별 집계)',
        d.showHall ? '켜짐' : '꺼짐 (기본)',
        '<p class="panel-sub" style="margin-top:0">상점 화면에 월별 최다 수령자(이번 달 집계 포함)를 표시할지 설정해요. 기본은 꺼져 있고 순위만 표시돼요.</p>' +
          '<button type="button" class="btn ' + (d.showHall ? 'btn-berry' : 'btn-pine') + '" data-op="hallToggle">' +
          ICONS.trophy +
          '<span>' +
          (d.showHall ? '월별 집계 끄기 (순위만 보기)' : '월별 집계 켜기 (명예의 전당 보기)') +
          '</span></button>'
      ) +
      drawer('preset', ICONS.gift, '지급 사유 관리', d.presets.length + '개', catalogForm(d, 'preset')) +
      drawer('item', ICONS.trophy, '상품 관리', d.items.length + '개', catalogForm(d, 'item')) +
      drawer(
        'brand',
        ICONS.sliders,
        '부서명 · 보상 이름 변경',
        d.team + ' · ' + d.unit,
        '<div class="settings-preview"><div><small>CHRISTMAS WALLET</small><strong id="preview-team">' + esc(d.team) + '</strong></div><span class="settings-preview-unit" id="preview-unit">' + esc(d.unit) + '</span></div>' +
          '<form id="settings">' +
          fieldHtml({ name: 'name', label: '부서 이름', hint: '최대 25자', extra: 'maxlength="25" value="' + esc(d.team) + '"' }) +
          fieldHtml({ name: 'unit', label: '보상 단위 이름', hint: '최대 10자', extra: 'maxlength="10" value="' + esc(d.unit) + '"' }) +
          '<button class="btn btn-ink">저장</button>' +
          '</form>'
      ) +
      drawer(
        'audit',
        ICONS.download,
        '관리 이력 · 엑셀 백업',
        d.audit.length + '건',
        '<button type="button" class="btn btn-gold" id="download">' + ICONS.download + '<span>지급·교환 기록 내려받기 (.xlsx)</span></button>' +
          '<p class="panel-sub">회원 이름이 포함돼요. 인증 글과 사진은 엑셀에 포함되지 않아요.</p>' +
          '<div class="list-stack">' +
          (d.audit.length
            ? d.audit
                .map((x) => '<div class="list-row"><div class="list-row-copy"><div class="list-row-title">' + esc(x.note) + '</div><div class="list-row-meta">' + esc(stamp(x.t)) + '</div></div></div>')
                .join('')
            : '<div class="empty-state">아직 관리 이력이 없어요.</div>') +
          '</div>'
      ) +
      drawer(
        'clearLogs',
        ICONS.trash,
        '전체 로그 기록 삭제',
        d.logs.length + '건',
        '<p class="panel-sub" style="margin-top:0">모든 지급·교환·인증 기록과 인증 사진, 관리 이력을 삭제하고 전체 부서원 잔액을 0으로 초기화해요. 인증 글과 사진은 엑셀 백업에 포함되지 않아요. 부서원 계정·비밀번호·상품·설정은 유지돼요.</p>' +
          '<button type="button" class="btn btn-berry" data-op="clearAllLogs">' +
          ICONS.trash +
          '<span>모든 로그 기록 삭제</span></button>'
      )
    );
  }

  /* =========================================================
     3. NAVIGATION & MAIN APP SHELL
     ========================================================= */
  function getTabsFor(d) {
    const waitCnt = d.orders.filter((x) => x.state === '신청').length;
    if (d.admin) {
      return [
        { id: 'give', label: '선물 지급', short: '지급', icon: ICONS.send },
        { id: 'missions', label: '미션 인증', short: '인증', icon: ICONS.check },
        { id: 'orders', label: '교환·순위', short: '교환·순위', icon: ICONS.trophy, badge: waitCnt },
        { id: 'members', label: '부서원', short: '부서원', icon: ICONS.users },
        { id: 'settings', label: '설정', short: '설정', icon: ICONS.sliders }
      ];
    }
    const perksLabel = d.showHall ? '상점·전당' : '보상 상점';
    if (d.canGive) {
      return [
        { id: 'wallet', label: '내 지갑', short: '내 지갑', icon: ICONS.tree },
        { id: 'give', label: '선물 지급', short: '지급', icon: ICONS.send },
        ...((d.missions || []).length ? [{ id: 'missions', label: '미션 인증', short: '인증', icon: ICONS.check }] : []),
        { id: 'perks', label: perksLabel, short: '상점', icon: ICONS.gift },
        { id: 'ranks', label: '부서 순위', short: '순위', icon: ICONS.trophy }
      ];
    }
    return [
      { id: 'wallet', label: '내 지갑', short: '내 지갑', icon: ICONS.tree },
      ...((d.missions || []).length ? [{ id: 'missions', label: '미션 인증', short: '인증', icon: ICONS.check }] : []),
      { id: 'perks', label: perksLabel, short: '상점', icon: ICONS.gift },
      { id: 'ranks', label: '부서 순위', short: '순위', icon: ICONS.trophy }
    ];
  }

  function renderNavChrome(d, items, curTab) {
    const subLabel = d.admin ? '관리자 콘솔' : d.staff ? esc(d.staff) + ' · 성탄 지갑' : '2026 성탄 에디션';
    const fxBtns =
      '<a class="board-top-btn" href="/board" title="실시간 현황판">' + ICONS.board + '<span>현황판 ↗</span></a>' +
      '<button type="button" class="icon-btn' + (snowActive() ? ' is-active-fx' : ' is-muted') + '" data-action="toggle-snow" aria-label="눈 효과 전환" title="눈 효과">' + ICONS.snowflake + '</button>' +
      '<button type="button" class="icon-btn' + (soundActive() ? ' is-active-fx' : ' is-muted') + '" data-action="toggle-sound" aria-label="알림음 전환" title="알림음">' + (soundActive() ? ICONS.bellOn : ICONS.bellOff) + '</button>' +
      '<button type="button" class="icon-btn" data-action="logout" aria-label="로그아웃" title="로그아웃">' + ICONS.logout + '</button>';

    const lockup =
      '<div class="brand-lockup">' +
      '<span class="brand-star" aria-hidden="true">✦</span>' +
      '<div class="brand-text"><div class="brand-name">' + esc(d.team) + '</div><div class="brand-sub">' + subLabel + '</div></div>' +
      '</div>';

    const mobileTop = '<header class="mobile-topbar anim-in">' + lockup + '<div class="top-actions">' + fxBtns + '</div></header>';

    const desktopTop =
      '<header class="desktop-topbar anim-in">' + lockup + '<div class="top-actions">' + fxBtns + '</div>' +
      '<nav class="desktop-nav-pills" aria-label="메뉴">' +
      items
        .map(
          (it) =>
            '<button type="button" class="dnav-btn' + (curTab === it.id ? ' is-active' : '') + '" data-nav="' + it.id + '">' +
            it.icon + '<span>' + it.label + '</span>' +
            (it.badge ? '<span class="nav-badge">' + it.badge + '</span>' : '') +
            '</button>'
        )
        .join('') +
      '</nav></header>';

    const bottomBar =
      '<nav class="bottom-nav" aria-label="하단 메뉴">' +
      items
        .map(
          (it) =>
            '<button type="button" class="bnav-btn' + (curTab === it.id ? ' is-active' : '') + '" data-nav="' + it.id + '">' +
            it.icon + '<span>' + it.short + '</span>' +
            (it.badge ? '<span class="nav-badge">' + it.badge + '</span>' : '') +
            '</button>'
        )
        .join('') +
      '</nav>';

    return { mobileTop, desktopTop, bottomBar };
  }

  function pageHead(title, badgeText, badgeCls = '') {
    return (
      '<div class="page-head anim-in d1"><h1>' + esc(title) + '</h1>' +
      (badgeText ? '<span class="head-stamp nowrap' + (badgeCls ? ' ' + badgeCls : '') + '">' + esc(badgeText) + '</span>' : '') +
      '</div>'
    );
  }

  function renderMain(d, { op = 'view', previous = null, before = [], gain = 0 } = {}) {
    root.className = 'app-shell is-narrow';
    const items = getTabsFor(d);
    if (!items.some((x) => x.id === currentTab)) {
      currentTab = d.admin ? 'give' : 'wallet';
    }

    const u = esc(d.unit);
    const nav = renderNavChrome(d, items, currentTab);
    const opts = [...d.users]
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      .map((x) => '<option value="' + esc(x.id) + '" data-has-birth="' + (x.hasBirth ? '1' : '0') + '">' + esc(x.name) + '</option>')
      .join('');

    let headerBlock = '';
    let bodyHtml = '';

    if (d.admin) {
      const totalBal = d.users.reduce((s, x) => s + x.bal, 0);
      const pendingCount = d.orders.filter((x) => x.state === '신청').length;

      if (currentTab === 'give') {
        headerBlock =
          '<aside class="admin-studio-head anim-in d1">' +
          '<div class="studio-copy">' +
          '<div class="studio-eyebrow">ADMIN STUDIO · 성탄절 에디션</div>' +
          '<h1 class="studio-title" id="hero-bal">부서원 ' + d.users.length + '명</h1>' +
          '<p class="studio-meta"><strong>' + esc(d.name) + '</strong>님의 관리 화면 · 총 <span class="nowrap" id="admin-total-bal">' + totalBal.toLocaleString('ko-KR') + ' ' + u + '</span></p>' +
          '</div>' +
          '<img class="studio-art" src="/assets/xmas-gift.webp" alt="" width="84" height="84">' +
          '</aside>';

        bodyHtml =
          '<div id="goalBox"></div>' +
          givePanel(d) +
          '<section class="panel anim-in d3">' +
          '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.sparkles + '<span>최근 지급 내역</span></h2></div><span class="count-pill" id="recent-count">' + d.logs.length + '건</span></div>' +
          '<div class="feed-list" id="recent">' + records(d) + '</div>' +
          '</section>';
      } else if (currentTab === 'missions') {
        headerBlock = pageHead('미션 인증', '관리자', 'is-cobalt');
        bodyHtml = missionsPanel(d);
      } else if (currentTab === 'orders') {
        headerBlock = pageHead('교환 · 부서 순위', pendingCount ? '대기 ' + pendingCount + '건' : d.users.length + '명', pendingCount ? 'is-red' : 'is-cobalt');
        bodyHtml = perksPanels(d) + ranksPanelHtml(d);
      } else if (currentTab === 'members') {
        headerBlock = pageHead('부서원 · 권한 관리', '총 ' + d.users.length + '명', 'is-cobalt');
        bodyHtml = membersTabHtml(d, opts, op === 'import');
      } else {
        headerBlock = pageHead('부서 운영 설정', d.team + ' · ' + d.unit);
        bodyHtml = settingsTabHtml(d);
      }
    } else {
      const ranked = d.users.filter((x) => x.bal > 0).sort((a, b) => b.bal - a.bal);
      const myEntry = ranked.find((x) => x.name === d.name);
      const myRank = myEntry ? 1 + ranked.findIndex((y) => y.bal === myEntry.bal) + '위' : '-';
      const shownBal = gain > 0 ? Math.max(0, d.bal - gain) : d.bal;

      if (currentTab === 'wallet') {
        headerBlock =
          '<aside class="wallet-ticket anim-in d1">' +
          '<div class="wallet-ticket-top">' +
          '<div class="ticket-main">' +
          '<span class="ticket-title-tag">' + ICONS.crown + '<span>' + esc(d.title) + '</span></span>' +
          '<h1 class="hero-bal"><span id="hero-bal">' + shownBal.toLocaleString('ko-KR') + '</span><span class="hero-unit nowrap">' + u + '</span></h1>' +
          '<p class="hero-owner"><strong>' + esc(d.name) + '</strong>님의 지갑' + (d.staff ? ' (' + esc(d.staff) + ')' : '') + '</p>' +
          '</div>' +
          '<div class="ticket-stub"><img src="/assets/xmas-coin.webp" alt="" width="88" height="88"></div>' +
          '</div>' +
          '<div class="ticket-foot">' +
          '<div class="ticket-stat"><span>내 순위</span><strong>' + myRank + '</strong></div>' +
          '<div class="ticket-stat"><span>누적 획득</span><strong class="nowrap">' + d.earned.toLocaleString('ko-KR') + ' ' + u + '</strong></div>' +
          '<div class="ticket-stat"><span>받은 내역</span><strong>' + d.logs.length + '건</strong></div>' +
          '</div></aside>';

        bodyHtml =
          '<div id="goalBox"></div>' +
          recoveryPanel(d) +
          '<section class="panel anim-in d2">' +
          '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.gift + '<span>최근 지급 내역</span></h2></div><span class="count-pill">' + d.logs.length + '건</span></div>' +
          '<div class="feed-list" id="recent">' + records(d) + '</div>' +
          '</section>';
      } else if (currentTab === 'give' && d.canGive) {
        headerBlock = pageHead('선물 지급', esc(d.staff || '운영진'), 'is-cobalt');
        bodyHtml =
          givePanel(d) +
          '<section class="panel anim-in d3">' +
          '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.sparkles + '<span>최근 내역</span></h2></div><span class="count-pill">' + d.logs.length + '건</span></div>' +
          '<div class="feed-list" id="recent">' + records(d) + '</div>' +
          '</section>';
      } else if (currentTab === 'missions') {
        headerBlock = pageHead('미션 인증', '함께 도전해요', 'is-cobalt');
        bodyHtml = missionsPanel(d);
      } else if (currentTab === 'perks') {
        headerBlock = pageHead(d.showHall ? '상점 · 명예의 전당' : '보상 상점 · 내 칭호', '내 잔액 ' + d.bal.toLocaleString('ko-KR') + ' ' + d.unit);
        bodyHtml = perksPanels(d);
      } else {
        headerBlock = pageHead('부서 순위', '참여 ' + d.users.length + '명', 'is-cobalt');
        bodyHtml = ranksPanelHtml(d);
      }
    }

    root.innerHTML = nav.mobileTop + nav.desktopTop + headerBlock + bodyHtml + nav.bottomBar;

    if (document.getElementById('shop-post-list')) refreshShopPosts();
    if (document.getElementById('mission-list')) refreshMissionProofs();

    if (typeof goalCard === 'function' && document.getElementById('goalBox')) {
      goalCard(d.goal, d.unit);
    }
    if (typeof walletRanks === 'function' && document.getElementById('liveRanks')) {
      walletRanks(d.users, d.unit, previous?.users, before, d.admin ? null : d.name, gain > 0 ? 4200 : op === 'give' ? 2350 : 0);
    }
  }

  /* =========================================================
     4. API CALLER, CELEBRATIONS & SMART POLLING
     ========================================================= */
  async function call(op = 'view', data = {}) {
    if (busy) return;
    busy = true;
    root.setAttribute('aria-busy', 'true');
    try {
      if (typeof data.name === 'string') data.name = data.name.trim();
      if (typeof data.unit === 'string') data.unit = data.unit.trim();
      if (op === 'login') data.role = data.name === 'admin' ? 'admin' : 'member';
      if (op === 'activate') Object.assign(data, pending);
      if (['activate', 'setup'].includes(op)) {
        if (data.name !== (data.confirm || '').trim()) {
          return note('본인 실명이 일치하지 않아요.', 'error');
        }
        data.confirm = data.name;
        if (data.p !== data.repeat) {
          return note('비밀번호가 일치하지 않아요.', 'error');
        }
      }

      const retryable = ['give', 'redeem'].includes(op);
      const fingerprint = retryable ? JSON.stringify([op, sessionStorage.talentKey, data]) : '';
      const token = retryable && retry?.fingerprint === fingerprint ? retry.token : crypto.randomUUID();
      if (retryable) retry = { fingerprint, token };

      const payload = { op, token, claimAwards: !document.hidden, key: sessionStorage.talentKey, ...data };
      const d = await request(payload);
      if (retryable) retry = null;

      if (d.error) {
        if (!last && op === 'view') {
          root.innerHTML =
            '<div class="loading-card">' +
            '<img class="empty-illus" src="/assets/xmas-gift.webp" alt="" width="92" height="92">' +
            '<h1>지갑을 열지 못했어요</h1>' +
            '<p style="margin-bottom:16px">' + esc(d.error) + '</p>' +
            '<button type="button" class="btn btn-ink" data-action="retry-view">다시 시도</button></div>';
        }
        return note(d.error, 'error');
      }

      let recoveryDeviceChecked = null;
      if (op === 'recoveryEnroll' && d.recoverySaved) {
        try {
          const status = await request({ op:'view', key:d.key });
          if (!status.error && !status.login) {
            recoveryDeviceChecked = Boolean(status.recoveryThisDevice);
            d.recoveryThisDevice = recoveryDeviceChecked;
          }
        } catch { /* The number was saved; a later view can recheck the browser. */ }
      }

      const resetDone = d.resetDone;
      delete d.resetDone;
      const deletedUser = d.deletedUser;
      delete d.deletedUser;
      const clearedUserLogs = d.clearedUserLogs;
      delete d.clearedUserLogs;
      const clearedAllLogs = d.clearedAllLogs;
      delete d.clearedAllLogs;
      const cleanupWarning = d.cleanupWarning;
      delete d.cleanupWarning;
      const sent = d.sent;
      delete d.sent;
      if (op === 'give' && sent) { nameReviewNotes = []; nameDeclaredCount = null; }

      if (d.verified) {
        pending = { name: data.name, pin: data.p ?? data.pin };
        return screen('activate');
      }

      if (d.recovered) {
        clearShopImages(); clearMissionImages(); sessionStorage.removeItem('talentKey');
        last = null; pending = {}; currentTab = '';
        screen('member'); note('비밀번호를 변경했어요. 새 번호로 로그인해 주세요.', 'ok');
        return;
      }

      if (d.setup || d.login || op === 'logout') {
        clearShopImages();
        clearMissionImages();
        if (op === 'logout') clearMissionQrPending();
        sessionStorage.removeItem('talentKey');
        if (typeof clearRanks === 'function') clearRanks();
        last = null;
        pending = {};
        currentTab = '';
        limit = 100;
        nameReviewNotes = [];
        nameDeclaredCount = null;
        screen(d.setup ? 'waiting' : 'member');
        if (op === 'logout') note('안전하게 로그아웃했어요.', 'ok');
        return;
      }

      pending = {};
      sessionStorage.talentKey = d.key;
      if (['login', 'setup', 'activate'].includes(op)) {
        currentTab = d.admin ? 'give' : 'wallet';
        note('');
      }
      if (missionQrPending && !d.admin && d.missions.some((m) => m.id === missionQrPending.missionId) && (!last || ['login', 'activate'].includes(op))) currentTab = 'missions';

      const head = d.logs[0];
      const previous = last;
      const batch = d.batch;
      delete d.batch;
      const gain = d.admin
        ? 0
        : batch?.amount ?? (batch === undefined && previous && op === 'view' ? d.bal - previous.bal : 0);
      const welcome = !previous || returning || batch?.count > 1;
      returning = false;

      if (!gain && !resetDone && !deletedUser && !clearedUserLogs && !clearedAllLogs && last && op === 'view' && JSON.stringify(last) === JSON.stringify(d)) {
        return;
      }

      const before = [...document.querySelectorAll('#liveRanks article')].map((el) => el.getBoundingClientRect().top);
      last = d;

      const formBusy = Boolean(
        modalRoot.innerHTML ||
          document.querySelector('#app form:focus-within, #app details[open]') ||
          document.getElementById('give-names')?.value.trim() ||
          chosen().length
      );
      const userMeta = (u) => u.id + ':' + (u.staff || '') + ':' + (u.hasBirth ? 1 : 0) + ':' + (u.adminOnly ? 1 : 0);
      if (
        previous &&
        previous.title === d.title &&
        previous.staff === d.staff &&
        previous.canGive === d.canGive &&
        previous.publicNames === d.publicNames &&
        previous.showHall === d.showHall &&
        previous.staffGivingEnabled === d.staffGivingEnabled &&
        previous.recoveryLast4 === d.recoveryLast4 &&
        previous.recoveryThisDevice === d.recoveryThisDevice &&
        JSON.stringify(previous.missions) === JSON.stringify(d.missions) &&
        previous.team === d.team &&
        previous.unit === d.unit &&
        op === 'view' &&
        (d.admin || formBusy) &&
        !gain &&
        previous.bal === d.bal &&
        JSON.stringify(previous.items) === JSON.stringify(d.items) &&
        JSON.stringify(previous.presets) === JSON.stringify(d.presets) &&
        JSON.stringify(previous.orders) === JSON.stringify(d.orders) &&
        previous.users.map(userMeta).join(',') === d.users.map(userMeta).join(',')
      ) {
        const rec = document.getElementById('recent');
        if (rec) rec.innerHTML = records(d);
        const recCnt = document.getElementById('recent-count');
        if (recCnt) recCnt.textContent = d.logs.length + '건';
        const adminTot = document.getElementById('admin-total-bal');
        if (adminTot) adminTot.textContent = d.users.reduce((s, x) => s + x.bal, 0).toLocaleString('ko-KR') + ' ' + d.unit;
        if (typeof goalCard === 'function') goalCard(d.goal, d.unit);
        const fame = document.getElementById('fame');
        if (fame) fame.innerHTML = hallRows(d);
        if (typeof walletRanks === 'function' && document.getElementById('liveRanks')) {
          walletRanks(d.users, d.unit, previous.users, before, d.admin ? null : d.name, 0);
        }
        return;
      }

      renderMain(d, { op, previous, before, gain });
      if (missionQrPending && !missionQrPrompted && !missionQrPrompting) {
        missionQrPrompted = true;
        setTimeout(() => claimPendingMissionQr(), 0);
      }

      if (cleanupWarning) {
        note('일부 인증·상점 기록을 정리하지 못했어요. 관리자에게 확인을 요청해 주세요.', 'error');
      } else if (resetDone) {
        note(resetDone + '님 비밀번호를 초기화했어요. 본인 생일 4자리로 다시 로그인할 수 있어요.', 'ok');
      } else if (deletedUser) {
        note(deletedUser.name + ' 부서원을 삭제했어요.', 'ok');
      } else if (clearedUserLogs) {
        note(
          clearedUserLogs.name +
            '님의 기록(지급 ' +
            clearedUserLogs.removedLogs +
            '건 · 교환 ' +
            clearedUserLogs.removedOrders +
            '건)을 삭제했어요.',
          'ok'
        );
      } else if (clearedAllLogs) {
        note('모든 로그 기록을 삭제하고 잔액을 0으로 초기화했어요.', 'ok');
      } else if (op === 'give' && sent) {
        if (typeof award === 'function') {
          award('send', data.n * sent, d.unit, '지급 완료', sent + '명에게 각 ' + data.n + '개씩 선물했어요');
        }
        window.xmasSound?.chime?.('give');
      } else if (gain > 0) {
        const balEl = document.getElementById('hero-bal');
        if (typeof rollTalent === 'function') rollTalent(balEl, Math.max(0, d.bal - gain), d.bal, '', 4200);
        if (typeof award === 'function') {
          award(
            'receive',
            gain,
            d.unit,
            welcome ? '그동안 쌓인 ' + d.unit : d.unit + ' 도착!',
            (batch?.count > 1 ? batch.count + '건을 받았어요.\\n' : head?.n === gain && head.msg ? head.msg + '\\n' : '') +
              '현재 잔액 ' + d.bal.toLocaleString('ko-KR') + ' ' + d.unit,
            balEl
          );
        }
        window.xmasSound?.chime?.('receive');
      } else if (!d.admin && previous && previous.bal !== d.bal) {
        const balEl = document.getElementById('hero-bal');
        if (typeof rollTalent === 'function') rollTalent(balEl, previous.bal, d.bal, '', 0);
      } else if (op === 'boardPublic') {
        note(d.publicNames ? '현황판 익명 모드를 껐어요. (실명 공개)' : '현황판 익명 모드를 켰어요.', 'ok');
      } else if (op === 'hallToggle') {
        note(d.showHall ? '명예의 전당(월별 집계)을 켰어요.' : '명예의 전당(월별 집계)을 껐어요.', 'ok');
      } else if (op === 'staffGiving') {
        note(d.staffGivingEnabled ? '직분자의 지급을 다시 허용했어요.' : '직분자의 지급을 중단했어요.', 'ok');
      } else if (op === 'memberVisibility') {
        note('부서원 공개 설정을 저장했어요.', 'ok');
      } else if (op === 'saveMission') {
        note('미션 설정을 저장했어요.', 'ok');
      } else if (op === 'recoveryEnroll') {
        note(recoveryDeviceChecked === true ? '휴대폰 번호와 이 기기를 등록했어요.' : recoveryDeviceChecked === false ? '번호는 저장됐지만 이 기기를 확인하지 못했어요. 브라우저의 쿠키 설정을 확인해 주세요.' : '번호는 저장됐어요. 이 기기의 등록 상태를 다시 확인해 주세요.', recoveryDeviceChecked === true ? 'ok' : 'error');
      } else if (op === 'recoveryRemove') {
        note('등록한 휴대폰 번호를 삭제했어요.', 'ok');
      } else if (['add', 'settings', 'role', 'preset', 'item', 'goal', 'redeem', 'void', 'fulfill', 'refund', 'remove'].includes(op)) {
        note('저장했어요.', 'ok');
        if (op === 'redeem') window.xmasSound?.chime?.('ok');
      } else if (op === 'import') {
        note(d.issued + '명 등록 완료했어요.', 'ok');
      }
    } catch {
      if (!last && op === 'view') {
        root.innerHTML =
          '<div class="loading-card">' +
          '<img class="empty-illus" src="/assets/xmas-gift.webp" alt="" width="92" height="92">' +
          '<h1>지갑을 열지 못했어요</h1>' +
          '<button type="button" class="btn btn-ink" data-action="retry-view">다시 시도</button></div>';
      }
      note(op === 'give' ? '지급 내역을 먼저 확인해 주세요. 중복 지급될 수 있어요.' : '서버 연결을 확인해 주세요.', 'error');
    } finally {
      busy = false;
      root.removeAttribute('aria-busy');
    }
  }

  /* =========================================================
     5. PASSWORD MATCH VALIDATOR & EXCEL BACKUP BUILDER
     ========================================================= */
  function checkPair(f) {
    const formId = f?.getAttribute?.('id');
    if (!f || !['activate', 'setup', 'recover'].includes(formId)) return true;
    const a = f.elements.p.value;
    const b = f.elements.repeat.value;
    const out = f.querySelector('#match');
    let ok = false;
    let hasErr = false;
    let text = '';

    if (formId === 'activate' || formId === 'recover') {
      const validPin = /^[0-9]{4}$/.test(a);
      const sameAsBirth = Boolean(formId === 'activate' && validPin && pending.pin && a === pending.pin);
      ok = validPin && !sameAsBirth && a === b;
      hasErr = Boolean(!/^[0-9]*$/.test(a) || !/^[0-9]*$/.test(b) || sameAsBirth || (validPin && b && a !== b));
      const msg =
        !a && !b
          ? '사용할 숫자 4자리를 두 번 입력해 주세요.'
          : !/^[0-9]*$/.test(a) || !/^[0-9]*$/.test(b)
            ? '숫자만 4자리 입력해 주세요.'
            : !validPin
              ? '숫자 4자리를 모두 입력해 주세요.'
              : sameAsBirth
                ? '생일 4자리와 다른 숫자로 정해 주세요.'
                : !b
                  ? '확인 칸에도 4자리를 입력해 주세요.'
                  : a !== b
                    ? '두 번호가 달라요. 두 칸 보기를 눌러 확인하세요.'
                    : '사용할 수 있는 4자리 번호예요.';
      text = '새 번호 ' + Array.from(a).length + '/4자리 · 확인 ' + Array.from(b).length + '/4자리 — ' + msg;
    } else {
      ok = a.length >= 10 && a.length <= 128 && a === b;
      hasErr = Boolean(a && b);
      const spaces = (s) => s.trim() !== s;
      const msg =
        !a && !b
          ? '새 비밀번호를 두 번 입력해 주세요.'
          : !b
            ? '확인 칸에도 입력해 주세요.'
            : a !== b
              ? spaces(a) || spaces(b)
                ? '앞뒤 공백을 확인해 주세요.'
                : a.toLowerCase() === b.toLowerCase()
                  ? '대소문자가 달라요.'
                  : '두 비밀번호가 달라요. 두 칸 보기를 눌러 확인하세요.'
              : ok
                ? '두 비밀번호가 일치해요.'
                : '두 칸은 같아요. 새 비밀번호를 10~128자로 입력하세요.';
      text = '새 비밀번호 ' + Array.from(a).length + '자 · 확인 ' + Array.from(b).length + '자 — ' + msg;
    }

    if (out) {
      out.className = 'status-note' + (ok ? ' is-ok' : hasErr ? ' is-err' : '');
      out.innerHTML = (ok ? ICONS.check : ICONS.alert) + '<span>' + esc(text) + '</span>';
    }
    const submitBtn = f.querySelector('button:not([type]), button[type="submit"]');
    if (submitBtn) submitBtn.disabled = !ok;
    return ok;
  }

  async function downloadBook() {
    const d = await request({ op: 'export', key: sessionStorage.talentKey });
    if (!d.logs) return note('관리자 로그인을 확인해 주세요.', 'error');
    const sheets = [
      ['지급 내역', [['지급 일시 (한국)', '이름', '수량', '지급 사유', '지급자', '상태', '취소 사유', '취소 일시'], ...d.logs.map((x) => [stamp(x.t), x.name, x.n, x.msg, x.actor || '기존 관리자', x.voided ? '취소' : '지급', x.voided?.msg || '', x.voided ? stamp(x.voided.t) : ''])]],
      ['잔액', [['이름', '잔액', '권한'], ...d.members]],
      ['교환', [['신청 일시', '이름', '상품', '가격', '상태', '처리 일시'], ...d.orders.map((x) => [stamp(x.t), x.name, x.label, x.n, x.state, x.done ? stamp(x.done) : ''])]],
      ['관리 이력', [['일시', '처리자', '내용'], ...d.audit.map((x) => [stamp(x.t), x.actor, x.note])]]
    ];
    const ns = 'http://schemas.openxmlformats.org/';
    const mainNs = ns + 'spreadsheetml/2006/main';
    const relNs = ns + 'officeDocument/2006/relationships';
    const relsNs = ns + 'package/2006/relationships';
    const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const files = {
      '[Content_Types].xml':
        '<Types xmlns="' + ns + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + type + 'sheet.main+xml"/>' +
        sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="' + type + 'worksheet+xml"/>').join('') + '</Types>',
      '_rels/.rels': '<Relationships xmlns="' + relsNs + '"><Relationship Id="r1" Type="' + relNs + '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': '<workbook xmlns="' + mainNs + '" xmlns:r="' + relNs + '"><sheets>' + sheets.map(([s], i) => '<sheet name="' + esc(s) + '" sheetId="' + (i + 1) + '" r:id="r' + i + '"/>').join('') + '</sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<Relationships xmlns="' + relsNs + '">' + sheets.map((_, i) => '<Relationship Id="r' + i + '" Type="' + relNs + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '</Relationships>'
    };
    sheets.forEach(([, rows], i) => {
      files['xl/worksheets/sheet' + (i + 1) + '.xml'] =
        '<worksheet xmlns="' + mainNs + '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="8" width="28" customWidth="1"/></cols><sheetData>' +
        rows
          .map(
            (row) =>
              '<row>' +
              row
                .map((v) =>
                  typeof v === 'number'
                    ? '<c><v>' + v + '</v></c>'
                    : '<c t="inlineStr"><is><t xml:space="preserve">' + esc(v).replace(/[\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f]/g, '') + '</t></is></c>'
                )
                .join('') +
              '</row>'
          )
          .join('') +
        '</sheetData></worksheet>';
    });
    const enc = new TextEncoder();
    const word = (x) => [x & 255, (x >>> 8) & 255];
    const dLong = (x) => [...word(x), ...word(x >>> 16)];
    const pieces = [];
    const central = [];
    let offset = 0;
    for (const [file, xml] of Object.entries(files)) {
      const bytes = enc.encode(xml);
      const fname = enc.encode(file);
      let crc = -1;
      for (const b of bytes) {
        crc ^= b;
        for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
      const meta = [20, 0, 0, 0, 0, 0, 0, 0, 33, 0, ...dLong(~crc), ...dLong(bytes.length), ...dLong(bytes.length), ...word(fname.length), 0, 0];
      const head = new Uint8Array([80, 75, 3, 4, ...meta, ...fname]);
      pieces.push(head, bytes);
      central.push(80, 75, 1, 2, 20, 0, ...meta, ...Array(10).fill(0), ...dLong(offset), ...fname);
      offset += head.length + bytes.length;
    }
    const cnt = word(pieces.length / 2);
    const blob = new Blob([...pieces, new Uint8Array(central), new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, ...cnt, ...cnt, ...dLong(central.length), ...dLong(offset), 0, 0])], { type: type + 'sheet' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '달란트_운영기록.xlsx';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  /* =========================================================
     6. EVENT WIRING
     ========================================================= */
  for (const ev of ['input', 'change', 'focusin', 'pageshow']) window.addEventListener(ev, syncLogin);
  setInterval(() => {
    if (!document.hidden) syncLogin();
    const pairForm = document.querySelector('form#setup, form#activate, form#recover');
    if (pairForm && !document.hidden) checkPair(pairForm);
  }, 500);

  for (const ev of ['input', 'change', 'compositionend', 'focusout']) {
    document.addEventListener(ev, (e) => {
      const f = e.target?.form;
      if (f) checkPair(f);
    });
  }

  document.addEventListener(
    'toggle',
    (e) => {
      const el = e.target;
      if (el?.matches?.('details[data-drawer]')) {
        const key = el.getAttribute('data-drawer');
        if (el.open) openDrawers.add(key);
        else openDrawers.delete(key);
      }
    },
    true
  );

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'give-names') {
      const feedback = document.getElementById('name-feedback');
      if (feedback) { feedback.className = 'name-feedback'; feedback.textContent = ''; }
      const parsed = resolveRecipientNames(t.value, []);
      if (parsed.header?.onePer) {
        const amount = document.getElementById('give-n');
        const reason = document.getElementById('give-msg');
        if (amount && !amount.value) amount.value = '1';
        if (reason && !reason.value.trim()) reason.value = parsed.header.label;
      }
      return;
    }
    if (t.id === 'search') {
      const q = t.value.trim();
      for (const l of document.querySelectorAll('.choices label')) {
        l.hidden = q ? !l.textContent.includes(q) : false;
      }
      selection();
      return;
    }
    if (t.name === 'recipient') {
      selection();
      return;
    }
    const formId = t.form?.getAttribute?.('id');
    if (formId === 'settings') {
      const pTeam = document.getElementById('preview-team');
      const pUnit = document.getElementById('preview-unit');
      if (pTeam) pTeam.textContent = t.form.elements.name.value.trim() || '우리 부서';
      if (pUnit) pUnit.textContent = t.form.elements.unit.value.trim() || '달란트';
    }
  });

  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'shop-photo') { previewShopPhoto(t); return; }
    if (t.matches?.('.mission-photo-input')) { previewMissionPhoto(t); return; }
    if (t.id === 'reset-id') {
      const opt = t.selectedOptions?.[0];
      const noBirth = Boolean(opt && opt.value && opt.dataset.hasBirth === '0');
      const resetPin = document.getElementById('reset-pin');
      const resetHint = document.getElementById('reset-pin-hint');
      if (resetPin) {
        resetPin.required = noBirth;
        resetPin.placeholder = noBirth ? '기존 계정: 생일 4자리 입력 필수' : '등록된 생일 유지 시 비워두기';
      }
      if (resetHint) {
        resetHint.textContent = noBirth
          ? '이 계정은 생일 정보가 없어 초기화할 때 생일 4자리를 함께 입력해야 해요.'
          : '생일이 등록된 부서원은 비워두고 바로 초기화할 수 있어요.';
      }
      return;
    }
    if (t.id === 'showBoth' && t.form) {
      for (const name of ['p', 'repeat']) t.form.elements[name].type = t.checked ? 'text' : 'password';
      return;
    }
    if (t.id !== 'roster' || !t.files.length) return;
    try {
      const members = JSON.parse(await t.files[0].text());
      if (!Array.isArray(members) || !members.length) {
        t.value = '';
        return note('등록 파일을 확인해 주세요.', 'error');
      }
      const ok = await confirmModal({
        title: '명단 일괄 등록',
        subtitle: members.length + '명의 생일 인증 정보를 등록할까요?',
        illus: '/assets/xmas-coin.webp',
        rows: [
          { label: '등록 대상', value: members.length + '명' },
          { label: '안내', value: '이미 설정한 비밀번호는 유지됩니다' }
        ],
        confirmLabel: '등록하기',
        confirmClass: 'btn-pine'
      });
      if (ok) await call('import', { members });
    } catch {
      note('등록 파일을 확인해 주세요.', 'error');
    } finally {
      t.value = '';
    }
  });

  document.addEventListener('dragover', (e) => {
    const dz = e.target.closest('#roster-drop');
    if (dz) dz.classList.add('is-drag');
  });
  document.addEventListener('dragleave', (e) => {
    const dz = e.target.closest('#roster-drop');
    if (dz) dz.classList.remove('is-drag');
  });
  document.addEventListener('drop', (e) => {
    const dz = e.target.closest('#roster-drop');
    if (dz) dz.classList.remove('is-drag');
  });

  document.addEventListener('click', async (e) => {
    window.xmasSound?.unlock?.();

    const pwBtn = e.target.closest('[data-toggle-pw]');
    if (pwBtn) {
      const inp = pwBtn.parentElement?.querySelector('input');
      if (inp) {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        pwBtn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
        pwBtn.setAttribute('aria-label', show ? '비밀번호 숨기기' : '비밀번호 보기');
      }
      return;
    }

    const screenBtn = e.target.closest('[data-screen]');
    if (screenBtn) {
      screen(screenBtn.getAttribute('data-screen'));
      return;
    }

    const navBtn = e.target.closest('[data-nav]');
    if (navBtn && last) {
      currentTab = navBtn.getAttribute('data-nav');
      renderMain(last, { op: 'nav' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const actBtn = e.target.closest('[data-action]');
    if (actBtn) {
      const act = actBtn.getAttribute('data-action');
      if (act === 'logout') call('logout');
      else if (act === 'retry-view') call('view');
      else if (act === 'toggle-snow') {
        const on = window.xmasSnow?.toggle?.();
        note(on ? '성탄절 눈 내리기 효과를 켰어요.' : '눈 내리기 효과를 껐어요.', 'info');
        syncFxTopbar();
      } else if (act === 'toggle-sound') {
        const on = window.xmasSound?.toggle?.();
        note(on ? '성탄 알림음을 켰어요.' : '알림음을 껐어요.', 'info');
        syncFxTopbar();
      }
      return;
    }

    const b = e.target.closest('button');
    if (!b || busy) return;

    if (b.id === 'shop-refresh') { await refreshShopPosts(); return; }
    if (b.dataset.shopDelete) { await deleteShopPost(b.dataset.shopDelete); return; }
    if (b.id === 'mission-refresh') { await refreshMissionProofs(true); return; }
    if (b.dataset.missionDelete) { await deleteMissionProof(b.dataset.missionDelete); return; }
    if (b.dataset.missionQr) { await manageMissionQr(b); return; }
    if (b.dataset.missionQrClaim) { await claimPendingMissionQr(); return; }

    if (b.id === 'loadMore' && last) {
      limit += 100;
      const rec = document.getElementById('recent');
      if (rec) rec.innerHTML = records(last);
      return;
    }
    if (b.id === 'download') {
      return downloadBook().catch(() => note('엑셀 저장을 다시 시도해 주세요.', 'error'));
    }
    if (b.id === 'applyNames') {
      applyNameList(true);
      return;
    }
    if (b.id === 'selectAll') {
      const boxes = Array.from(document.querySelectorAll('.choices label:not([hidden]) input'));
      const value = !boxes.every((x) => x.checked);
      boxes.forEach((x) => (x.checked = value));
      selection();
      return;
    }
    if (b.dataset.preset !== undefined && last) {
      const x = last.presets[b.dataset.preset];
      if (x && b.form) {
        b.form.elements.n.value = x.n;
        b.form.elements.msg.value = x.label;
      }
      return;
    }
    if (b.dataset.step !== undefined && b.form) {
      const delta = Number(b.dataset.step);
      const cur = Number(b.form.elements.n.value) || 0;
      b.form.elements.n.value = String(Math.min(99999, Math.max(1, cur + delta)));
      return;
    }
    if (b.dataset.amount !== undefined && b.form) {
      b.form.elements.n.value = b.dataset.amount;
      return;
    }

    const { op, id, kind } = b.dataset;
    if (!op) return;

    const data = { id, kind };
    if (op === 'redeem' && last) {
      const x = last.items.find((it) => it.id === id);
      if (!x) return;
      data.n = x.n;
      const ok = await confirmModal({
        title: x.label + ' 교환 신청',
        subtitle: '교환을 신청할까요? 잔액에서 차감됩니다.',
        illus: '/assets/xmas-gift.webp',
        rows: [
          { label: '상품명', value: x.label },
          { label: '필요 수량', value: x.n.toLocaleString('ko-KR') + ' ' + last.unit },
          { label: '교환 후 잔액', value: Math.max(0, last.bal - x.n).toLocaleString('ko-KR') + ' ' + last.unit }
        ],
        confirmLabel: '교환 신청',
        confirmClass: 'btn-berry'
      });
      if (ok) await call(op, data);
      return;
    }

    if (op === 'void' && last) {
      const x = last.logs.find((l) => l.ref === id);
      if (!x) return;
      const reason = await confirmModal({
        title: '지급 취소',
        subtitle: x.name + '님의 잔액에서 ' + x.n + ' ' + last.unit + '을 회수할까요?',
        illus: '/assets/xmas-coin.webp',
        rows: [
          { label: '대상', value: x.name },
          { label: '회수 수량', value: x.n.toLocaleString('ko-KR') + ' ' + last.unit },
          { label: '기존 사유', value: x.msg || '(없음)' }
        ],
        promptLabel: '지급 취소 사유',
        promptPlaceholder: '예) 중복 지급 정정',
        confirmLabel: '회수하기',
        confirmClass: 'btn-berry'
      });
      if (!reason) return;
      data.msg = reason;
      await call(op, data);
      return;
    }

    if (op === 'boardPublic' && last) {
      const next = !last.publicNames;
      const ok = await confirmModal({
        title: next ? '현황판 익명 끄기' : '현황판 익명 켜기',
        subtitle: next
          ? '로그인하지 않은 사람에게도 /board 현황판에서 부서원 실명이 보여요. 계속할까요?'
          : '/board 현황판에서 비로그인 방문자에게 부서원 이름을 익명으로 가릴까요?',
        illus: '/assets/xmas-coin.webp',
        confirmLabel: next ? '실명 공개로 전환' : '익명으로 가리기',
        confirmClass: next ? 'btn-berry' : 'btn-pine'
      });
      if (ok) await call('boardPublic', { publicNames: next });
      return;
    }

    if (op === 'staffGiving' && last) {
      const next = !last.staffGivingEnabled;
      const ok = await confirmModal({
        title: next ? '직분자 지급 다시 켜기' : '직분자 지급 중단',
        subtitle: next ? '직분자가 다시 달란트를 지급할 수 있어요.' : '부장·조장·헬퍼의 달란트 지급을 중단해요. 관리자는 계속 지급할 수 있어요.',
        confirmLabel: next ? '다시 켜기' : '지급 중단', confirmClass: next ? 'btn-pine' : 'btn-berry'
      });
      if (ok) await call('staffGiving', { enabled: next });
      return;
    }

    if (op === 'hallToggle' && last) {
      const next = !last.showHall;
      const ok = await confirmModal({
        title: next ? '월별 집계 켜기' : '월별 집계 끄기',
        subtitle: next
          ? '상점 화면에 명예의 전당(월별 집계)을 함께 표시할까요?'
          : '명예의 전당(월별 집계)을 숨기고 순위만 남길까요?',
        illus: '/assets/xmas-trophy.webp',
        confirmLabel: next ? '월별 집계 켜기' : '월별 집계 끄기',
        confirmClass: next ? 'btn-pine' : 'btn-berry'
      });
      if (ok) await call('hallToggle', { showHall: next });
      return;
    }

    if (op === 'clearAllLogs' && last) {
      const typed = await confirmModal({
        title: '모든 로그 기록 삭제',
        subtitle: '전체 지급·교환·인증 기록과 인증 사진, 관리 이력을 삭제하고 모든 부서원의 잔액을 0으로 초기화해요. 인증 글과 사진은 엑셀에 포함되지 않아요.',
        illus: '/assets/xmas-coin.webp',
        rows: [
          { label: '지급 내역', value: last.logs.length.toLocaleString('ko-KR') + '건 삭제' },
          { label: '교환 내역', value: (last.orders || []).length.toLocaleString('ko-KR') + '건 삭제' },
          { label: '관리 이력', value: (last.audit || []).length.toLocaleString('ko-KR') + '건 삭제' },
          { label: '유지 항목', value: '부서원 계정 · 비밀번호 · 상품 · 설정' }
        ],
        promptLabel: '확인을 위해 "전체삭제"를 입력하세요',
        promptPlaceholder: '전체삭제',
        confirmLabel: '모든 로그 삭제',
        confirmClass: 'btn-berry'
      });
      if (!typed) return;
      if (typed.trim() !== '전체삭제') {
        return note('확인 문구가 일치하지 않아 취소했어요.', 'error');
      }
      await call('clearAllLogs');
      return;
    }

    const ok = await confirmModal({
      title: b.textContent + ' 확인',
      subtitle: b.textContent + ' 처리할까요?',
      illus: '/assets/xmas-coin.webp',
      confirmLabel: b.textContent,
      confirmClass: op === 'refund' || op === 'remove' ? 'btn-berry' : 'btn-pine'
    });
    if (ok) await call(op, data);
  });

  document.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    if (busy || !checkPair(f)) return;
    window.xmasSound?.unlock?.();

    const op = f.dataset.opForm || f.getAttribute('id');
    if (op === 'shopPost') { await submitShopPost(f); return; }
    if (op === 'missionClaim' || op === 'missionEdit') { await submitMission(f, op === 'missionEdit'); return; }
    const v = Object.fromEntries(new FormData(f));
    if (v.n !== undefined && v.n !== '') v.n = Number(v.n);
    if (op === 'reset' && !v.pin) delete v.pin;

    if (op === 'recoveryRemove') {
      const ok = await confirmModal({ title:'비밀번호 찾기 번호 삭제', subtitle:'등록한 번호와 기기를 통한 비밀번호 찾기를 끌까요?', confirmLabel:'삭제', confirmClass:'btn-berry' });
      if (!ok) return;
    }

    if (op === 'saveMission') {
      v.reward = Number(v.reward); v.enabled = v.enabled === 'yes';
      if (!v.id) delete v.id;
      if (v.enabled && (!Number.isInteger(v.reward) || v.reward < 1)) return note('미션을 켜기 전에 보상 수량을 입력해 주세요.', 'error');
      const ok = await confirmModal({
        title: '미션 설정 저장',
        subtitle: v.enabled ? '로그인한 부서원이 이 미션을 인증하고 달란트를 받을 수 있어요.' : '부서원에게 이 미션을 숨겨요.',
        rows: [{ label: '미션', value: v.title }, { label: '보상', value: v.reward + ' ' + (last?.unit || '달란트') }, { label: '인증 횟수', value: v.frequency === 'daily' ? '하루 1회' : '사람당 1회' }],
        confirmLabel: '저장', confirmClass: 'btn-pine'
      });
      if (!ok) return;
    }

    if (op === 'memberVisibility' && last) {
      const person = last.users.find((u) => u.id === v.id);
      if (!person || !['true', 'false'].includes(v.adminOnly)) return note('부서원과 공개 범위를 선택해 주세요.', 'error');
      v.adminOnly = v.adminOnly === 'true';
      const ok = await confirmModal({
        title: '부서원 공개 설정',
        subtitle: person.name + '님의 정보를 ' + (v.adminOnly ? '관리자와 본인에게만 보이게 할까요?' : '다른 부서원에게도 보이게 할까요?'),
        confirmLabel: '저장', confirmClass: 'btn-pine'
      });
      if (!ok) return;
    }

    if (op === 'give') {
      if (!applyNameList()) return;
      v.n = Number(f.elements.n.value);
      v.msg = f.elements.msg.value;
      const people = chosen();
      if (!people.length) return note('받는 사람을 선택해 주세요.', 'error');
      v.ids = people.map((x) => x.value);
      delete v.recipient;
      const names = people.map((x) => {
        const label = x.parentElement;
        const name = label.querySelector('.recipient-name')?.textContent.trim() || '';
        const role = label.querySelector('.recipient-role')?.textContent.trim();
        return name + (role ? ' (' + role + ')' : '');
      });
      const nameSummary = names.join(', ');
      const selectedIds = new Set(people.map((person) => person.value));
      const reviewSummary = nameReviewNotes.map((item) => {
        const selected = item.candidates.some((candidate) => selectedIds.has(candidate.id));
        return item.name + (selected ? ' (선택됨)' : ' (제외)') + ' · ' + item.note;
      }).join(' / ');
      const countMismatch = nameDeclaredCount != null && nameDeclaredCount !== people.length;
      const ok = await confirmModal({
        title: (last?.unit || '달란트') + ' 선물 보내기',
        subtitle: people.length + '명에게 각각 ' + v.n + '개씩 총 ' + (people.length * v.n).toLocaleString('ko-KR') + '개를 지급할까요?' + (reviewSummary || countMismatch ? ' 확인이 필요한 내용이 있어요.' : ''),
        illus: '/assets/xmas-gift.webp',
        rows: [
          { label: '받는 사람', value: nameSummary, scroll: true },
          { label: '1인당 수량', value: '+' + v.n.toLocaleString('ko-KR') + ' ' + (last?.unit || '달란트') },
          { label: '총 지급량', value: (people.length * v.n).toLocaleString('ko-KR') + ' ' + (last?.unit || '달란트') },
          { label: '사유/메시지', value: v.msg?.trim() || '(메시지 없음)' },
          ...(countMismatch ? [{ label: '원문 인원 확인', value: '원문 ' + nameDeclaredCount + '명 · 현재 선택 ' + people.length + '명' }] : []),
          ...(reviewSummary ? [{ label: '확인 필요한 메모', value: reviewSummary, scroll: true }] : [])
        ],
        confirmLabel: '지급하기',
        confirmClass: 'btn-berry'
      });
      if (!ok) return;
    }

    if (['reset', 'role'].includes(op)) {
      const targetName = f.elements.id.selectedOptions?.[0]?.textContent || '';
      const ok = await confirmModal({
        title: op === 'role' ? '권한 변경' : '비밀번호 초기화',
        subtitle:
          op === 'role'
            ? targetName + '님의 권한을 변경할까요?'
            : targetName + '님의 비밀번호를 초기화할까요? 모든 기기에서 로그아웃되고 본인 생일 4자리로 다시 로그인할 수 있어요.',
        illus: '/assets/xmas-coin.webp',
        confirmLabel: op === 'role' ? '권한 변경' : '초기화',
        confirmClass: op === 'reset' ? 'btn-berry' : 'btn-pine'
      });
      if (!ok) return;
    }

    if (op === 'clearUserLogs' && last) {
      const targetName = f.elements.id.selectedOptions?.[0]?.textContent || '';
      const target = last.users.find((u) => u.id === v.id);
      const logCnt = last.logs.filter((l) => l.id === v.id).length;
      const orderCnt = (last.orders || []).filter((o) => o.user === v.id).length;
      const ok = await confirmModal({
        title: '사용자 기록 삭제',
        subtitle: targetName + '님의 지급·교환·인증 기록과 인증 사진을 삭제하고 잔액을 0으로 초기화할까요? 계정과 비밀번호는 유지돼요.',
        illus: '/assets/xmas-coin.webp',
        rows: [
          { label: '대상', value: targetName },
          { label: '현재 잔액', value: (target?.bal ?? 0).toLocaleString('ko-KR') + ' ' + last.unit + ' → 0' },
          { label: '지급 기록', value: logCnt.toLocaleString('ko-KR') + '건 삭제' },
          { label: '교환 기록', value: orderCnt.toLocaleString('ko-KR') + '건 삭제' }
        ],
        confirmLabel: '기록 삭제',
        confirmClass: 'btn-berry'
      });
      if (!ok) return;
    }

    if (op === 'deleteUser' && last) {
      const targetName = f.elements.id.selectedOptions?.[0]?.textContent || '';
      const target = last.users.find((u) => u.id === v.id);
      const logCnt = last.logs.filter((l) => l.id === v.id).length;
      const orderCnt = (last.orders || []).filter((o) => o.user === v.id).length;
      const typed = await confirmModal({
        title: '부서원 영구 삭제',
        subtitle: targetName + '님의 계정·잔액·지급·교환·인증 기록과 상점 글이 영구 삭제됩니다. 복구할 수 없어요.',
        illus: '/assets/xmas-coin.webp',
        rows: [
          { label: '삭제 대상', value: targetName },
          { label: '현재 잔액', value: (target?.bal ?? 0).toLocaleString('ko-KR') + ' ' + last.unit },
          { label: '연결 기록', value: '지급 ' + logCnt.toLocaleString('ko-KR') + '건 · 교환 ' + orderCnt.toLocaleString('ko-KR') + '건' }
        ],
        promptLabel: '삭제 확인을 위해 실명(' + targetName + ')을 입력하세요',
        promptPlaceholder: targetName,
        confirmLabel: '영구 삭제',
        confirmClass: 'btn-berry'
      });
      if (!typed) return;
      if (typed.trim() !== targetName) {
        return note('부서원 실명이 일치하지 않아 삭제를 취소했어요.', 'error');
      }
    }

    await call(op, v);
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted && last) {
      returning = true;
      call();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) returning = true;
    else if (last && !busy) call();
  });

  call();
  setInterval(() => {
    if (last && !document.hidden && !busy) call();
  }, 5000);
  setInterval(() => {
    if (last && !document.hidden && document.getElementById('shop-post-list')) refreshShopPosts();
  }, 30000);
  setInterval(() => {
    if (last && !document.hidden && document.getElementById('mission-list')) refreshMissionProofs();
  }, 30000);
})();
`;
