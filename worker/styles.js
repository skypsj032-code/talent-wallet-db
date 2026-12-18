export const STYLES = `
:root {
  --bg: #FAF8F3;
  --surface: #FFFFFF;
  --surface-2: #F3F1EC;
  --surface-hover: #EAE7E0;
  --line: #E6E3DC;
  --line-strong: #D1CCC2;

  --ink: #17201C;
  --ink-2: #525B56;
  --ink-3: #838B86;

  --pine: #0F5E43;
  --pine-deep: #0B3D2C;
  --pine-soft: #E5F4ED;
  --pine-ink: #0A4A34;

  --berry: #D6333B;
  --berry-deep: #B22229;
  --berry-soft: #FDECEC;
  --berry-ink: #A31D24;

  --gold: #D98B0A;
  --gold-bright: #FFD15C;
  --gold-soft: #FFF5D6;
  --gold-ink: #7F4E00;

  --teal: #0F766E;
  --terra: #C45A32;

  --ok: #0F5E43;
  --ok-soft: #E5F4ED;
  --err: #B22229;
  --err-soft: #FDECEC;

  --shadow-sm: 0 1px 2px rgba(23, 32, 28, 0.04);
  --shadow-card: 0 1px 2px rgba(23, 32, 28, 0.04), 0 10px 28px -12px rgba(23, 32, 28, 0.09);
  --shadow-hero: 0 16px 36px -14px rgba(11, 61, 44, 0.34);
  --shadow-float: 0 18px 44px -12px rgba(23, 32, 28, 0.25);

  --r-sm: 12px;
  --r-md: 16px;
  --r-lg: 22px;
  --r-xl: 26px;

  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --font: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', system-ui, sans-serif;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  min-height: 100dvh;
  background-color: var(--bg);
  background-image:
    radial-gradient(ellipse 65% 45% at 8% 0%, rgba(15, 94, 67, 0.09), transparent 65%),
    radial-gradient(ellipse 60% 42% at 92% 6%, rgba(217, 139, 10, 0.08), transparent 65%),
    radial-gradient(ellipse 65% 45% at 85% 98%, rgba(214, 51, 59, 0.07), transparent 65%);
  color: var(--ink);
  font-family: var(--font);
  font-size: 15px;
  line-height: 1.55;
  letter-spacing: -0.02em;
  word-break: keep-all;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

/* Shells: Mobile-First Narrow Everyday App */
.app-shell {
  position: relative;
  z-index: 2;
  margin: 0 auto;
}

.app-shell.is-narrow {
  width: min(100%, 500px);
  padding: 14px 16px 92px;
}

.app-shell.is-auth {
  width: min(100%, 460px);
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 18px 16px 28px;
}

@keyframes riseIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes cardIn {
  from { opacity: 0; transform: translateY(12px) scale(0.992); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes spinSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes toastIn {
  from { opacity: 0; transform: translate(-50%, -12px) scale(0.96); }
  to { opacity: 1; transform: translate(-50%, 0) scale(1); }
}

@keyframes rowFlash {
  0% { background-color: var(--gold-soft); }
  100% { background-color: transparent; }
}

.anim-in { animation: riseIn 0.42s var(--ease) both; }
.d1 { animation-delay: 0.04s; }
.d2 { animation-delay: 0.08s; }
.d3 { animation-delay: 0.12s; }

:focus-visible {
  outline: 2.5px solid var(--pine);
  outline-offset: 2px;
}

button, input, select {
  font-family: inherit;
  color: inherit;
}

a { color: inherit; }

button {
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
  touch-action: manipulation;
  transition: transform 0.15s var(--ease), background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
}

button:active:not(:disabled) { transform: scale(0.985); }
button:disabled { opacity: 0.44; cursor: not-allowed; }

input[type="number"] { -moz-appearance: textfield; }
input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

/* Loading Card */
.loading-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-xl);
  padding: 38px 24px;
  text-align: center;
  box-shadow: var(--shadow-card);
  margin: 12vh auto;
}

.loading-coin {
  width: 60px;
  height: 60px;
  margin: 0 auto 14px;
  display: block;
  animation: spinSlow 9s linear infinite;
}

.loading-card h1 { margin: 0 0 6px; font-size: 19px; font-weight: 760; }
.loading-card p { margin: 0; font-size: 14px; color: var(--ink-2); }

/* =========================================================
   NAV CHROME (MOBILE TOPBAR + BOTTOM BAR / DESKTOP 2-ROW TOPBAR)
   ========================================================= */
.mobile-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 0 14px;
}

.desktop-topbar {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  margin-bottom: 16px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-sm);
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.brand-coin {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
}

.brand-coin svg { width: 34px; height: 34px; }
.brand-text { min-width: 0; }

.brand-name {
  font-size: 15.5px;
  font-weight: 780;
  letter-spacing: -0.025em;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-sub {
  font-size: 11.5px;
  font-weight: 620;
  color: var(--pine);
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.board-top-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--pine-soft);
  border: 1px solid rgba(15, 94, 67, 0.22);
  color: var(--pine-ink);
  font-size: 12px;
  font-weight: 740;
  text-decoration: none;
  white-space: nowrap;
}

.board-top-btn:hover { background: #D7EFE3; }
.board-top-btn svg { width: 14px; height: 14px; flex-shrink: 0; }

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 650;
  box-shadow: var(--shadow-sm);
}

.icon-btn.only-icon { width: 34px; padding: 0; }
.icon-btn svg { width: 16px; height: 16px; flex-shrink: 0; }

.icon-btn:hover:not(:disabled) {
  background: var(--surface-2);
  color: var(--ink);
  border-color: var(--line-strong);
}

.icon-btn.is-active-fx {
  background: var(--pine-soft);
  color: var(--pine);
  border-color: rgba(15, 94, 67, 0.25);
}

.icon-btn.is-muted { color: var(--ink-3); }

.desktop-nav-pills {
  order: 3;
  width: 100%;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: var(--surface-2);
}

.dnav-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 34px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 660;
  color: var(--ink-2);
  white-space: nowrap;
}

.dnav-btn svg { width: 15px; height: 15px; flex-shrink: 0; }
.dnav-btn:hover:not(.is-active) { color: var(--ink); }

.dnav-btn.is-active {
  background: var(--pine);
  color: #FFFFFF;
  box-shadow: 0 2px 8px rgba(15, 94, 67, 0.28);
}

.nav-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--berry);
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.dnav-btn.is-active .nav-badge,
.bnav-btn.is-active .nav-badge {
  background: var(--gold-bright);
  color: var(--ink);
}

/* Mobile Fixed Bottom Tab Bar */
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 4px;
  padding: 6px 8px calc(8px + env(safe-area-inset-bottom, 0px));
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--line);
  box-shadow: 0 -6px 24px rgba(23, 32, 28, 0.06);
}

.bnav-btn {
  position: relative;
  flex: 1;
  max-width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 6px 4px;
  border-radius: 14px;
  font-size: 11px;
  font-weight: 660;
  color: var(--ink-2);
}

.bnav-btn svg { width: 20px; height: 20px; flex-shrink: 0; }
.bnav-btn .nav-badge { position: absolute; top: 3px; right: 16%; }

.bnav-btn.is-active {
  background: var(--pine-soft);
  color: var(--pine);
  font-weight: 760;
}

/* =========================================================
   AUTH CARD & /BOARD LINK
   ========================================================= */
.auth-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-xl);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  animation: cardIn 0.44s var(--ease) both;
}

.auth-hero {
  position: relative;
  padding: 32px 22px 22px;
  background: linear-gradient(135deg, var(--pine-deep) 0%, var(--pine) 60%, #197353 100%);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.auth-hero-copy { min-width: 0; flex: 1; }

.hero-eyebrow {
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold-bright);
  margin-bottom: 4px;
}

.auth-hero h1 {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 820;
  letter-spacing: -0.03em;
  line-height: 1.18;
}

.auth-hero p {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
}

.illus-badge {
  width: 76px;
  height: 76px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(255, 209, 92, 0.6);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  overflow: hidden;
}

.illus-badge img {
  width: 64px;
  height: 64px;
  object-fit: contain;
}

.auth-body { padding: 20px 22px 22px; }

.step-track {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.step-chip {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--ink-3);
}

.step-chip.is-active { background: var(--pine-soft); color: var(--pine); }
.step-chip.is-done { background: var(--gold-soft); color: var(--gold-ink); }
.step-dots { flex: 1; max-width: 28px; height: 1.5px; background: var(--line-strong); }

.auth-head { margin-bottom: 14px; }
.auth-head h2 { margin: 0 0 3px; font-size: 19px; font-weight: 780; letter-spacing: -0.025em; }
.auth-head p { margin: 0; font-size: 13.5px; color: var(--ink-2); }

.auth-hint-box {
  background: var(--pine-soft);
  border: 1px solid rgba(15, 94, 67, 0.16);
  color: var(--pine-ink);
  border-radius: var(--r-sm);
  padding: 11px 13px;
  font-size: 12.5px;
  line-height: 1.6;
  margin: -2px 0 15px;
}

.auth-hint-box b { color: var(--pine); font-weight: 780; }

.check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 640;
  color: var(--ink-2);
  margin: -4px 0 12px;
  cursor: pointer;
}

.check-row input {
  width: 17px;
  height: 17px;
  accent-color: var(--pine);
  margin: 0;
}

.identity-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--r-sm);
  background: var(--gold-soft);
  color: var(--gold-ink);
  font-size: 13.5px;
  font-weight: 680;
  margin-bottom: 12px;
}

.identity-banner svg { width: 17px; height: 17px; flex-shrink: 0; }

.auth-alt {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.board-link-card {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 16px;
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  color: var(--pine-ink);
  font-size: 14px;
  font-weight: 740;
  transition: transform 0.16s var(--ease), background-color 0.16s ease, border-color 0.16s ease;
}

.board-link-card:hover {
  background: var(--pine-soft);
  border-color: rgba(15, 94, 67, 0.25);
  transform: translateY(-1px);
}

.board-link-card svg { width: 18px; height: 18px; flex-shrink: 0; }

/* =========================================================
   HERO CARDS (MEMBER WALLET, ADMIN & STAFF)
   ========================================================= */
.hero-card {
  position: relative;
  overflow: hidden;
  border-radius: var(--r-xl);
  padding: 32px 20px 18px;
  color: #FFFFFF;
  margin-bottom: 16px;
  box-shadow: var(--shadow-hero);
}

.hero-card.is-pine {
  background: linear-gradient(135deg, var(--pine-deep) 0%, var(--pine) 58%, #1A7655 100%);
}

.hero-card.is-berry {
  background: linear-gradient(135deg, #9C1E26 0%, var(--berry) 62%, #E24B42 100%);
  box-shadow: 0 16px 36px -14px rgba(178, 34, 41, 0.34);
}

.hero-main-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.hero-copy { min-width: 0; flex: 1; }

.hero-title-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 209, 92, 0.2);
  border: 1px solid rgba(255, 209, 92, 0.45);
  color: var(--gold-bright);
  font-size: 11.5px;
  font-weight: 760;
  margin-bottom: 6px;
}

.hero-title-pill svg { width: 13px; height: 13px; flex-shrink: 0; }

.hero-bal {
  margin: 2px 0 4px;
  font-size: clamp(32px, 6vw, 42px);
  font-weight: 850;
  letter-spacing: -0.035em;
  line-height: 1.08;
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 7px;
}

.hero-unit { font-size: 18px; font-weight: 700; color: var(--gold-bright); }
.hero-owner { margin: 0; font-size: 13.5px; color: rgba(255, 255, 255, 0.86); }
.hero-owner strong { color: #FFFFFF; font-weight: 720; }

.hero-stats-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.hero-stat {
  background: rgba(255, 255, 255, 0.11);
  border-radius: 12px;
  padding: 8px 10px;
}

.hero-stat span { display: block; font-size: 11px; color: rgba(255, 255, 255, 0.8); }
.hero-stat strong { display: block; margin-top: 2px; font-size: 14.5px; font-weight: 780; color: #FFFFFF; font-variant-numeric: tabular-nums; }

.hero-cheer {
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.13);
  font-size: 12.5px;
  font-weight: 600;
  color: #FFF4D2;
}

/* =========================================================
   PANELS, FORMS, BUTTONS
   ========================================================= */
.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 18px;
  box-shadow: var(--shadow-card);
  margin-bottom: 16px;
  min-width: 0;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.panel-title-wrap { min-width: 0; }

.panel-title {
  margin: 0;
  font-size: 17px;
  font-weight: 780;
  letter-spacing: -0.025em;
  line-height: 1.3;
  display: flex;
  align-items: center;
  gap: 7px;
}

.panel-title svg { width: 20px; height: 20px; flex-shrink: 0; }
.panel-sub { margin: 3px 0 12px; font-size: 13px; color: var(--ink-2); }

.count-pill {
  flex-shrink: 0;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.count-pill.is-berry { background: var(--berry-soft); color: var(--berry-ink); }
.count-pill.is-gold { background: var(--gold-soft); color: var(--gold-ink); }

.field { margin-bottom: 13px; }
.field:last-of-type { margin-bottom: 16px; }

.field-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  font-weight: 660;
  color: var(--ink-2);
  margin-bottom: 5px;
}

.field-hint {
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.input-wrap { position: relative; display: flex; align-items: center; }

.input, .select {
  width: 100%;
  min-width: 0;
  height: 46px;
  padding: 0 13px;
  border-radius: var(--r-sm);
  border: 1.5px solid var(--line);
  background: var(--surface-2);
  font-size: 16px;
  font-weight: 480;
  color: var(--ink);
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.input::placeholder { color: var(--ink-3); }
.input:hover, .select:hover { border-color: var(--line-strong); }

.input:focus, .select:focus {
  outline: none;
  background: #FFFFFF;
  border-color: var(--pine);
  box-shadow: 0 0 0 3px rgba(15, 94, 67, 0.14);
}

.input.has-toggle { padding-right: 44px; }

.pw-toggle {
  position: absolute;
  right: 5px;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  color: var(--ink-2);
}

.pw-toggle:hover { background: var(--surface-hover); color: var(--ink); }
.pw-toggle svg { width: 18px; height: 18px; }

.search-box { position: relative; margin-bottom: 10px; }

.search-box svg {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: var(--ink-3);
  pointer-events: none;
}

.search-box .input { height: 40px; padding-left: 36px; font-size: 14px; }

.status-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  border: 1px solid var(--line);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-2);
  margin: -2px 0 14px;
}

.status-note.is-ok { background: var(--ok-soft); border-color: rgba(15, 94, 67, 0.25); color: var(--ok); }
.status-note.is-err { background: var(--err-soft); border-color: rgba(178, 34, 41, 0.25); color: var(--err); }
.status-note svg { width: 16px; height: 16px; flex-shrink: 0; }

/* Buttons */
.btn {
  width: 100%;
  min-height: 46px;
  padding: 10px 16px;
  border-radius: 13px;
  font-size: 15px;
  font-weight: 720;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn svg { width: 18px; height: 18px; flex-shrink: 0; }

.btn-pine {
  background: var(--pine);
  color: #FFFFFF;
  box-shadow: 0 8px 18px -6px rgba(15, 94, 67, 0.36);
}
.btn-pine:hover:not(:disabled) { background: var(--pine-deep); }

.btn-berry {
  background: var(--berry);
  color: #FFFFFF;
  box-shadow: 0 8px 18px -6px rgba(214, 51, 59, 0.38);
}
.btn-berry:hover:not(:disabled) { background: var(--berry-deep); }

.btn-gold {
  background: var(--gold-soft);
  color: var(--gold-ink);
  border: 1px solid rgba(217, 139, 10, 0.25);
}
.btn-gold:hover:not(:disabled) { background: #FCEBB8; }

.btn-secondary { background: var(--surface-2); color: var(--ink); }
.btn-secondary:hover:not(:disabled) { background: var(--surface-hover); }

.btn-ghost { min-height: 38px; background: transparent; color: var(--ink-2); font-size: 13.5px; font-weight: 650; }
.btn-ghost:hover:not(:disabled) { background: var(--surface-2); color: var(--ink); }

.btn-sm {
  width: auto;
  min-height: 31px;
  padding: 0 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 730;
}

.btn-sm.is-pine { background: var(--pine-soft); color: var(--pine-ink); }
.btn-sm.is-pine:hover:not(:disabled) { background: var(--pine); color: #FFFFFF; }
.btn-sm.is-berry { background: var(--berry-soft); color: var(--berry-ink); }
.btn-sm.is-berry:hover:not(:disabled) { background: var(--berry); color: #FFFFFF; }
.btn-sm.is-neutral { background: var(--surface-2); color: var(--ink-2); }
.btn-sm.is-neutral:hover:not(:disabled) { background: var(--surface-hover); color: var(--ink); }

/* Multi-Recipient Picker (.choices) & Preset Chips */
.give-sel-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.give-sel-bar b { font-size: 13.5px; color: var(--pine-ink); font-variant-numeric: tabular-nums; }

.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  max-height: 210px;
  overflow-y: auto;
  padding: 2px;
}

.choices label:not([hidden]) {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 11px;
  background: var(--surface-2);
  border: 1px solid transparent;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  overflow-wrap: anywhere;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.choices label:has(input:checked) {
  background: var(--pine-soft);
  border-color: rgba(15, 94, 67, 0.35);
  color: var(--pine-ink);
  font-weight: 720;
}

.choices input {
  width: 17px;
  height: 17px;
  margin: 0;
  flex-shrink: 0;
  accent-color: var(--pine);
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 650;
  white-space: nowrap;
}

.chip:hover { background: var(--surface-hover); color: var(--ink); }
.chip.is-selected { background: var(--pine); border-color: var(--pine); color: #FFFFFF; }
.chip.is-gold.is-selected { background: var(--gold-bright); border-color: var(--gold); color: var(--ink); font-weight: 760; }

.amount-stepper { display: flex; align-items: center; gap: 8px; }

.step-btn {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  border: 1.5px solid var(--line);
  color: var(--ink);
  font-size: 20px;
  font-weight: 650;
  display: grid;
  place-items: center;
}

.step-btn:hover { background: var(--surface-hover); }
.amount-input { text-align: center; font-size: 21px; font-weight: 800; font-variant-numeric: tabular-nums; }

/* Activity Feed & Ledger Items */
.feed-list { display: flex; flex-direction: column; }

.feed-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 6px;
  margin: 0 -6px;
  border-radius: var(--r-sm);
  border-top: 1px solid var(--line);
}

.feed-item:first-child { border-top: none; padding-top: 4px; }
.feed-item.is-fresh { animation: rowFlash 2.2s var(--ease) both; }
.feed-item.is-voided { opacity: 0.72; }

.feed-main { display: flex; align-items: flex-start; gap: 10px; min-width: 0; flex: 1; }

.feed-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--berry-soft);
  color: var(--berry);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.feed-icon svg { width: 17px; height: 17px; }
.feed-copy { min-width: 0; flex: 1; }
.feed-name { font-size: 14px; font-weight: 720; overflow-wrap: anywhere; }
.feed-msg { margin-top: 2px; font-size: 13px; color: var(--ink-2); overflow-wrap: anywhere; line-height: 1.45; }
.feed-time { margin-top: 3px; font-size: 11.5px; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.feed-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }

.amount-pill {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--gold-soft);
  color: var(--gold-ink);
  font-size: 12.5px;
  font-weight: 780;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.amount-pill.is-void { background: var(--berry-soft); color: var(--berry-ink); text-decoration: line-through; }

/* Reward Shop, Orders, Hall of Fame, Title Track */
.list-stack { display: flex; flex-direction: column; }

.list-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid var(--line);
}

.list-row:first-child { border-top: none; padding-top: 2px; }
.list-row:last-child { padding-bottom: 2px; }
.list-row-copy { min-width: 0; flex: 1; overflow-wrap: anywhere; }
.list-row-title { font-size: 14.5px; font-weight: 730; color: var(--ink); }
.list-row-meta { font-size: 12.5px; color: var(--ink-2); margin-top: 2px; }
.list-row-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }

.state-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 760;
}

.state-badge.is-wait { background: var(--gold-soft); color: var(--gold-ink); }
.state-badge.is-done { background: var(--pine-soft); color: var(--pine-ink); }
.state-badge.is-refund { background: var(--berry-soft); color: var(--berry-ink); }

.title-tiers {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin: 12px 0 10px;
}

.tier-pill {
  text-align: center;
  padding: 8px 4px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  font-size: 11.5px;
  font-weight: 660;
  color: var(--ink-2);
}

.tier-pill b { display: block; font-size: 12.5px; color: var(--ink); margin-bottom: 1px; }
.tier-pill.is-reached { background: var(--gold-soft); border-color: rgba(217, 139, 10, 0.35); color: var(--gold-ink); }
.tier-pill.is-current { background: var(--pine); border-color: var(--pine); color: #FFFFFF; }
.tier-pill.is-current b { color: var(--gold-bright); }

.staff-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.staff-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--pine-soft);
  color: var(--pine-ink);
  font-size: 12.5px;
  font-weight: 680;
}

.form-divider { border: 0; border-top: 1px solid var(--line); margin: 18px 0; }

/* Festive Podium on Ranks Tab */
.podium {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  align-items: end;
  margin-bottom: 14px;
  padding-top: 10px;
}

.podium-slot {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 14px 8px 12px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface-2);
  min-width: 0;
}

.podium-slot.pos-1 { order: 2; padding-top: 20px; padding-bottom: 16px; }
.podium-slot.pos-2 { order: 1; }
.podium-slot.pos-3 { order: 3; }
.podium-slot.medal-1 { background: linear-gradient(180deg, #FFF9E4 0%, #FFF2C6 100%); border-color: rgba(217, 139, 10, 0.28); }
.podium-slot.medal-2 { background: linear-gradient(180deg, #F0FAF5 0%, #E3F5EC 100%); border-color: rgba(15, 94, 67, 0.22); }
.podium-slot.medal-3 { background: linear-gradient(180deg, #FFF4F4 0%, #FCE8E8 100%); border-color: rgba(214, 51, 59, 0.2); }
.podium-slot.is-me { box-shadow: inset 0 0 0 1.5px var(--pine); }

.podium-crown { position: absolute; top: -13px; left: 50%; transform: translateX(-50%); width: 24px; height: 20px; }

.podium-medal {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-size: 12.5px;
  font-weight: 800;
  color: #FFFFFF;
  font-variant-numeric: tabular-nums;
  margin-bottom: 7px;
}

.medal-1 .podium-medal { background: var(--gold); }
.medal-2 .podium-medal { background: var(--pine); }
.medal-3 .podium-medal { background: var(--berry); }
.podium-name { width: 100%; font-size: 14px; font-weight: 740; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.podium-bal { margin-top: 2px; font-size: 12.5px; font-weight: 780; color: var(--gold-ink); font-variant-numeric: tabular-nums; }

/* Dropzone & Settings Live Preview */
.dropzone {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 7px;
  padding: 20px 16px;
  border-radius: var(--r-md);
  border: 1.5px dashed var(--line-strong);
  background: var(--surface-2);
  cursor: pointer;
}

.dropzone:hover, .dropzone.is-drag { border-color: var(--pine); background: var(--pine-soft); }
.dropzone input[type="file"] { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }

.dropzone-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--line);
  display: grid;
  place-items: center;
}

.dropzone-icon svg { width: 19px; height: 19px; }
.dropzone strong { font-size: 14px; }
.dropzone span { font-size: 12.5px; color: var(--ink-2); }

.settings-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, var(--pine-deep), var(--pine));
  color: #FFFFFF;
  margin-bottom: 14px;
}

.settings-preview small { display: block; font-size: 10.5px; letter-spacing: 0.14em; color: var(--gold-bright); margin-bottom: 2px; }
.settings-preview strong { font-size: 17px; font-weight: 760; }

.settings-preview-unit {
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  color: var(--gold-bright);
  font-size: 12.5px;
  font-weight: 750;
  white-space: nowrap;
}

/* Empty State */
.empty-state {
  padding: 22px 12px;
  text-align: center;
  color: var(--ink-2);
  font-size: 13.5px;
}

.empty-illus { width: 88px; height: 88px; object-fit: contain; display: block; margin: 0 auto 8px; }
.empty-state svg { width: 28px; height: 28px; margin: 0 auto 8px; display: block; color: var(--ink-3); }

/* Modal / Bottom Sheet */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(23, 32, 28, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-card {
  width: min(100%, 400px);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-xl);
  padding: 22px;
  box-shadow: var(--shadow-float);
  animation: cardIn 0.24s var(--ease) both;
}

.modal-illus { width: 64px; height: 64px; object-fit: contain; display: block; margin: 0 auto 8px; }
.modal-title { margin: 0 0 4px; font-size: 19px; font-weight: 780; text-align: center; }
.modal-sub { margin: 0 0 14px; font-size: 13.5px; color: var(--ink-2); text-align: center; }

.modal-summary {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  padding: 12px 14px;
  margin-bottom: 16px;
}

.modal-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  font-size: 13.5px;
  border-top: 1px solid var(--line);
}

.modal-row:first-child { border-top: none; padding-top: 0; }
.modal-row:last-child { padding-bottom: 0; }
.modal-row span { color: var(--ink-3); flex-shrink: 0; }
.modal-row strong { text-align: right; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }

.reset-pin-box {
  background: linear-gradient(135deg, var(--pine-deep), var(--pine));
  color: var(--gold-bright);
  border-radius: var(--r-md);
  padding: 16px;
  text-align: center;
  margin-bottom: 14px;
}

.reset-pin-box small { display: block; color: rgba(255, 255, 255, 0.8); font-size: 12px; margin-bottom: 4px; }
.reset-pin-code { font-size: 30px; font-weight: 850; letter-spacing: 0.14em; font-variant-numeric: tabular-nums; }

.modal-actions {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 10px;
}

.modal-actions.is-single { grid-template-columns: 1fr; }

/* Floating Toast */
#toast {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9500;
  pointer-events: none;
  max-width: min(92vw, 440px);
}

#toast:empty { display: none; }

.toast-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  background: var(--ink);
  color: #FFFFFF;
  font-size: 13.5px;
  font-weight: 660;
  box-shadow: var(--shadow-float);
  animation: toastIn 0.3s var(--ease) both;
}

.toast-pill.is-celebrate {
  background: linear-gradient(135deg, var(--pine-deep), var(--pine));
  color: var(--gold-bright);
  border: 1px solid rgba(255, 209, 92, 0.35);
}

.toast-pill.is-ok { background: var(--pine); color: #FFFFFF; }
.toast-pill.is-error { background: var(--berry-deep); color: #FFFFFF; }
.toast-pill svg { width: 17px; height: 17px; flex-shrink: 0; }

/* Responsive Desktop Shell Switching (>=900px) */
@media (min-width: 900px) {
  .app-shell.is-narrow { padding: 24px 0 42px; }
  .mobile-topbar, .bottom-nav { display: none; }
  .desktop-topbar { display: flex; }
}

@media (max-width: 560px) {
  .modal-backdrop { align-items: flex-end; padding: 0; }
  .modal-card { width: 100%; border-radius: 24px 24px 0 0; padding: 22px 18px 28px; }
}

@media (max-width: 390px) {
  .illus-badge { width: 64px; height: 64px; }
  .illus-badge img { width: 54px; height: 54px; }
  .podium { gap: 6px; }
  .podium-slot { padding: 12px 5px 10px; }
  .title-tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
