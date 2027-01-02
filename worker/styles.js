export const STYLES = `
:root {
  --paper: #FFFDF8;
  --card: #FFFFFF;
  --tint: #F6F3EC;
  --tint-hover: #EDE8DC;
  --rule: #E4DFD4;
  --rule-strong: #CEC7B8;

  --ink: #141C19;
  --ink-2: #515C56;
  --ink-3: #8A948E;

  --red: #E0353B;
  --red-deep: #B81F28;
  --red-wash: #FFF1F0;

  --green: #0E6B4B;
  --green-deep: #0F3D2E;
  --green-wash: #EAF6F0;

  --cobalt: #2254C5;
  --cobalt-wash: #EEF3FF;

  --gold: #E6A419;
  --gold-bright: #FFD447;
  --gold-wash: #FFF8DF;
  --gold-ink: #8A5300;

  --shadow-sm: 0 1px 2px rgba(20, 28, 25, 0.04);
  --shadow-card: 0 1px 2px rgba(20, 28, 25, 0.04), 0 10px 26px -14px rgba(20, 28, 25, 0.08);
  --shadow-float: 0 20px 48px -12px rgba(20, 28, 25, 0.25);

  --r-sm: 10px;
  --r-md: 12px;
  --r-lg: 18px;
  --r-xl: 22px;

  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --font: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', system-ui, sans-serif;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  min-height: 100dvh;
  background-color: var(--paper);
  background-image:
    radial-gradient(ellipse 60% 42% at 6% 0%, rgba(14, 107, 75, 0.06), transparent 65%),
    radial-gradient(ellipse 55% 40% at 94% 8%, rgba(34, 84, 197, 0.05), transparent 65%),
    radial-gradient(ellipse 60% 42% at 88% 96%, rgba(224, 53, 59, 0.05), transparent 65%);
  color: var(--ink);
  font-family: var(--font);
  font-size: 15px;
  line-height: 1.55;
  letter-spacing: -0.02em;
  word-break: keep-all;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

.nowrap { white-space: nowrap; }

.app-shell {
  position: relative;
  z-index: 2;
  margin: 0 auto;
}

.app-shell.is-narrow {
  width: min(100%, 500px);
  padding: 12px 16px 92px;
}

.app-shell.is-auth {
  width: min(100%, 444px);
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 20px 16px 28px;
}

@keyframes riseIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes cardIn {
  from { opacity: 0; transform: translateY(10px) scale(0.992); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes spinSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes toastIn {
  from { opacity: 0; transform: translate(-50%, -10px) scale(0.97); }
  to { opacity: 1; transform: translate(-50%, 0) scale(1); }
}

@keyframes rowFlash {
  0% { background-color: var(--gold-wash); }
  100% { background-color: transparent; }
}

.anim-in { animation: riseIn 0.36s var(--ease) both; }
.d1 { animation-delay: 0.03s; }
.d2 { animation-delay: 0.06s; }
.d3 { animation-delay: 0.09s; }

:focus-visible {
  outline: 2.5px solid var(--cobalt);
  outline-offset: 2px;
}

button, input, select { font-family: inherit; color: inherit; }
a { color: inherit; }

button {
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
  touch-action: manipulation;
  transition: transform 0.14s var(--ease), background-color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}

button:active:not(:disabled) { transform: scale(0.985); }
button:disabled { opacity: 0.44; cursor: not-allowed; }

input[type="number"] { -moz-appearance: textfield; }
input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

/* Loading Card */
.loading-card {
  background: var(--card);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-xl);
  padding: 36px 24px;
  text-align: center;
  box-shadow: var(--shadow-card);
  margin: 12vh auto;
}

.loading-coin {
  width: 58px;
  height: 58px;
  margin: 0 auto 14px;
  display: block;
  animation: spinSlow 9s linear infinite;
}

.loading-card h1 { margin: 0 0 6px; font-size: 19px; font-weight: 780; }
.loading-card p { margin: 0; font-size: 14px; color: var(--ink-2); }

/* =========================================================
   CLEAN TOPBAR & BOTTOM TAB BAR
   ========================================================= */
.mobile-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 0 14px;
}

.desktop-topbar {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  margin-bottom: 14px;
  background: var(--card);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-sm);
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.brand-star {
  color: var(--red);
  font-size: 17px;
  line-height: 1;
  flex-shrink: 0;
}

.brand-text { min-width: 0; }

.brand-name {
  font-size: 16.5px;
  font-weight: 820;
  letter-spacing: -0.03em;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-sub {
  font-size: 11px;
  font-weight: 650;
  color: var(--ink-2);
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
  border-radius: var(--r-sm);
  background: var(--cobalt-wash);
  border: 1px solid rgba(34, 84, 197, 0.22);
  color: var(--cobalt);
  font-size: 12px;
  font-weight: 760;
  text-decoration: none;
  white-space: nowrap;
}

.board-top-btn:hover { background: #E0E9FF; }
.board-top-btn svg { width: 14px; height: 14px; flex-shrink: 0; }

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--r-sm);
  background: var(--card);
  border: 1px solid var(--rule);
  color: var(--ink-2);
  box-shadow: var(--shadow-sm);
}

.icon-btn svg { width: 16px; height: 16px; flex-shrink: 0; }
.icon-btn:hover:not(:disabled) { background: var(--tint); color: var(--ink); border-color: var(--rule-strong); }

.icon-btn.is-active-fx {
  background: var(--green-wash);
  color: var(--green);
  border-color: rgba(14, 107, 75, 0.25);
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
  border-radius: var(--r-md);
  background: var(--tint);
}

.dnav-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 34px;
  padding: 0 8px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 680;
  color: var(--ink-2);
  white-space: nowrap;
}

.dnav-btn svg { width: 15px; height: 15px; flex-shrink: 0; }
.dnav-btn:hover:not(.is-active) { color: var(--ink); }

.dnav-btn.is-active {
  background: var(--ink);
  color: #FFFFFF;
}

.nav-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--red);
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
  padding: 6px 10px calc(8px + env(safe-area-inset-bottom, 0px));
  background: rgba(255, 253, 248, 0.96);
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--rule);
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
  border-radius: var(--r-md);
  font-size: 11px;
  font-weight: 660;
  color: var(--ink-2);
}

.bnav-btn svg { width: 20px; height: 20px; flex-shrink: 0; }
.bnav-btn .nav-badge { position: absolute; top: 3px; right: 18%; }

.bnav-btn.is-active {
  background: var(--green-wash);
  color: var(--green);
  font-weight: 780;
}

/* =========================================================
   AUTH POSTER CARD (UNCAGED LARGE RISOGRAPH ART ON PAPER)
   ========================================================= */
.auth-card {
  background: var(--card);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-xl);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  animation: cardIn 0.4s var(--ease) both;
}

.auth-stage {
  position: relative;
  padding: 24px 22px 18px;
  background: linear-gradient(180deg, #FFF8EA 0%, #FFFDF8 100%);
  border-bottom: 1.5px dashed var(--rule-strong);
  text-align: center;
}

.auth-art {
  display: block;
  width: 132px;
  height: 132px;
  object-fit: contain;
  margin: 0 auto 8px;
}

.auth-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--red);
  margin-bottom: 3px;
}

.auth-stage h1 {
  margin: 0;
  font-size: 27px;
  font-weight: 860;
  letter-spacing: -0.035em;
  color: var(--ink);
  line-height: 1.15;
}

.auth-stage p {
  margin: 4px 0 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-2);
}

.auth-body { padding: 20px 22px 22px; }

.step-track { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }

.step-chip {
  font-size: 12px;
  font-weight: 740;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--tint);
  color: var(--ink-3);
}

.step-chip.is-active { background: var(--cobalt-wash); color: var(--cobalt); }
.step-chip.is-done { background: var(--gold-wash); color: var(--gold-ink); }
.step-dots { flex: 1; max-width: 28px; height: 1.5px; background: var(--rule-strong); }

.auth-head { margin-bottom: 14px; }
.auth-head h2 { margin: 0 0 3px; font-size: 19px; font-weight: 800; letter-spacing: -0.025em; }
.auth-head p { margin: 0; font-size: 13.5px; color: var(--ink-2); }

.auth-hint-box {
  background: var(--cobalt-wash);
  border: 1px solid rgba(34, 84, 197, 0.18);
  color: #1A3B8E;
  border-radius: var(--r-md);
  padding: 11px 13px;
  font-size: 12.5px;
  line-height: 1.6;
  margin: -2px 0 15px;
}

.auth-hint-box b { color: var(--cobalt); font-weight: 780; }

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

.check-row input { width: 17px; height: 17px; accent-color: var(--cobalt); margin: 0; }

.identity-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--r-md);
  background: var(--gold-wash);
  color: var(--gold-ink);
  font-size: 13.5px;
  font-weight: 700;
  margin-bottom: 12px;
}

.identity-banner svg { width: 17px; height: 17px; flex-shrink: 0; }

.auth-alt {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--rule);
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
  background: var(--card);
  border: 1.5px solid var(--rule);
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  color: var(--ink);
  font-size: 14px;
  font-weight: 760;
  transition: transform 0.16s var(--ease), background-color 0.16s ease, border-color 0.16s ease;
}

.board-link-card:hover { background: var(--cobalt-wash); border-color: rgba(34, 84, 197, 0.3); color: var(--cobalt); transform: translateY(-1px); }
.board-link-card svg { width: 18px; height: 18px; flex-shrink: 0; color: var(--cobalt); }

/* =========================================================
   PRIMARY TAB TICKET HEADERS (ONLY WALLET & GIVE TAB!)
   ========================================================= */
.wallet-ticket {
  background: var(--card);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-xl);
  overflow: hidden;
  box-shadow: var(--shadow-card);
  margin-bottom: 14px;
}

.wallet-ticket-top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 114px;
}

.ticket-main {
  background: var(--green-deep);
  color: #FFFFFF;
  padding: 18px 18px 16px;
  min-width: 0;
}

.ticket-title-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 8px;
  background: rgba(255, 212, 71, 0.18);
  border: 1px solid rgba(255, 212, 71, 0.45);
  color: var(--gold-bright);
  font-size: 11.5px;
  font-weight: 780;
  margin-bottom: 8px;
}

.ticket-title-tag svg { width: 13px; height: 13px; flex-shrink: 0; }

.hero-bal {
  margin: 0 0 4px;
  font-size: clamp(32px, 6.5vw, 40px);
  font-weight: 860;
  letter-spacing: -0.035em;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
}

.hero-unit { font-size: 17px; font-weight: 720; color: var(--gold-bright); }
.hero-owner { margin: 0; font-size: 13px; color: rgba(255, 255, 255, 0.85); }
.hero-owner strong { color: #FFFFFF; font-weight: 740; }

.ticket-stub {
  position: relative;
  background: #FFF9EC;
  border-left: 1.5px dashed rgba(20, 28, 25, 0.18);
  display: grid;
  place-items: center;
  padding: 10px 8px;
}

.ticket-stub:before,
.ticket-stub:after {
  content: '';
  position: absolute;
  left: -8px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--paper);
}

.ticket-stub:before { top: -8px; }
.ticket-stub:after { bottom: -8px; }

.ticket-stub img {
  width: 88px;
  height: 88px;
  object-fit: contain;
}

.ticket-foot {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--rule);
  background: var(--card);
}

.ticket-stat {
  padding: 11px 10px;
  text-align: center;
  border-left: 1px solid var(--rule);
}

.ticket-stat:first-child { border-left: none; }
.ticket-stat span { display: block; font-size: 11px; color: var(--ink-2); font-weight: 600; }
.ticket-stat strong { display: block; margin-top: 2px; font-size: 14.5px; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }

/* Admin Blush-Snow Gift Studio Header */
.admin-studio-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 16px 18px;
  border-radius: var(--r-xl);
  background: #FFF5F3;
  border: 1.5px solid #F2D2CE;
  box-shadow: var(--shadow-card);
  margin-bottom: 14px;
}

.studio-copy { min-width: 0; flex: 1; }

.studio-eyebrow {
  font-size: 11px;
  font-weight: 820;
  letter-spacing: 0.14em;
  color: var(--red);
  margin-bottom: 4px;
}

.studio-title {
  margin: 0 0 3px;
  font-size: 23px;
  font-weight: 860;
  letter-spacing: -0.035em;
  color: var(--ink);
  line-height: 1.15;
}

.studio-meta {
  margin: 0;
  font-size: 13px;
  font-weight: 620;
  color: var(--ink-2);
}

.studio-art {
  width: 84px;
  height: 84px;
  object-fit: contain;
  flex-shrink: 0;
}

/* Compact Editorial Page Header for Secondary Tabs */
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 2px 0 14px;
  padding-bottom: 10px;
  border-bottom: 1.5px solid var(--rule);
}

.page-head h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 840;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.head-stamp {
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--gold-wash);
  border: 1px solid #E5C874;
  color: var(--gold-ink);
  font-size: 12.5px;
  font-weight: 780;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.head-stamp.is-cobalt { background: var(--cobalt-wash); border-color: rgba(34, 84, 197, 0.24); color: var(--cobalt); }
.head-stamp.is-red { background: var(--red-wash); border-color: rgba(224, 53, 59, 0.24); color: var(--red-deep); }

/* =========================================================
   PANELS, FORMS, BUTTONS
   ========================================================= */
.panel {
  background: var(--card);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-lg);
  padding: 18px;
  box-shadow: var(--shadow-card);
  margin-bottom: 14px;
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
  font-size: 16.5px;
  font-weight: 800;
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
  padding: 3px 9px;
  border-radius: 8px;
  background: var(--tint);
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 740;
  font-variant-numeric: tabular-nums;
}

.count-pill.is-berry { background: var(--red-wash); color: var(--red-deep); }
.count-pill.is-gold { background: var(--gold-wash); color: var(--gold-ink); }

.field { margin-bottom: 13px; }
.field:last-of-type { margin-bottom: 16px; }

.field-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  font-weight: 680;
  color: var(--ink-2);
  margin-bottom: 5px;
}

.field-hint { font-size: 12px; font-weight: 500; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.input-wrap { position: relative; display: flex; align-items: center; }

.input, .select {
  width: 100%;
  min-width: 0;
  height: 45px;
  padding: 0 13px;
  border-radius: var(--r-md);
  border: 1.5px solid var(--rule);
  background: var(--tint);
  font-size: 16px;
  font-weight: 500;
  color: var(--ink);
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.input::placeholder { color: var(--ink-3); }
.input:hover, .select:hover { border-color: var(--rule-strong); }

.input:focus, .select:focus {
  outline: none;
  background: #FFFFFF;
  border-color: var(--cobalt);
  box-shadow: 0 0 0 3px rgba(34, 84, 197, 0.14);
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

.pw-toggle:hover { background: var(--tint-hover); color: var(--ink); }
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
  border-radius: var(--r-md);
  background: var(--tint);
  border: 1px solid var(--rule);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-2);
  margin: -2px 0 14px;
}

.status-note.is-ok { background: var(--green-wash); border-color: rgba(14, 107, 75, 0.25); color: var(--green); }
.status-note.is-err { background: var(--red-wash); border-color: rgba(224, 53, 59, 0.25); color: var(--red-deep); }
.status-note svg { width: 16px; height: 16px; flex-shrink: 0; }

/* Buttons (Crisp 12px editorial radii) */
.btn {
  width: 100%;
  min-height: 46px;
  padding: 10px 16px;
  border-radius: var(--r-md);
  font-size: 15px;
  font-weight: 740;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn svg { width: 18px; height: 18px; flex-shrink: 0; }

.btn-ink { background: var(--ink); color: #FFFFFF; }
.btn-ink:hover:not(:disabled) { background: #26332D; }

.btn-pine { background: var(--green); color: #FFFFFF; }
.btn-pine:hover:not(:disabled) { background: var(--green-deep); }

.btn-berry { background: var(--red); color: #FFFFFF; }
.btn-berry:hover:not(:disabled) { background: var(--red-deep); }

.btn-gold { background: var(--gold-wash); color: var(--gold-ink); border: 1.5px solid #E5C874; }
.btn-gold:hover:not(:disabled) { background: #FCEEBF; }

.btn-secondary { background: var(--tint); color: var(--ink); border: 1px solid var(--rule); }
.btn-secondary:hover:not(:disabled) { background: var(--tint-hover); }

.btn-ghost { min-height: 38px; background: transparent; color: var(--ink-2); font-size: 13.5px; font-weight: 660; }
.btn-ghost:hover:not(:disabled) { background: var(--tint); color: var(--ink); }

.btn-sm {
  width: auto;
  min-height: 31px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 740;
}

.btn-sm.is-pine { background: var(--green-wash); color: var(--green); }
.btn-sm.is-pine:hover:not(:disabled) { background: var(--green); color: #FFFFFF; }
.btn-sm.is-berry { background: var(--red-wash); color: var(--red-deep); }
.btn-sm.is-berry:hover:not(:disabled) { background: var(--red); color: #FFFFFF; }
.btn-sm.is-cobalt { background: var(--cobalt-wash); color: var(--cobalt); }
.btn-sm.is-cobalt:hover:not(:disabled) { background: var(--cobalt); color: #FFFFFF; }
.btn-sm.is-neutral { background: var(--tint); color: var(--ink-2); }
.btn-sm.is-neutral:hover:not(:disabled) { background: var(--tint-hover); color: var(--ink); }

/* Multi-Recipient Picker (.choices) & Preset Chips */
.name-batch { padding: 13px; border: 1px solid var(--rule); border-radius: var(--r-md); background: var(--tint); }
.name-batch-input { display: block; height: auto; min-height: 78px; padding: 10px 12px; resize: vertical; line-height: 1.5; background: #FFFFFF; }
.name-batch-help, .name-feedback { margin: 7px 0 0; color: var(--ink-3); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.name-batch-button { margin-top: 8px; }
.name-feedback:empty { display: none; }
.name-feedback.is-error { color: var(--red-deep); }
.name-feedback.is-ok { color: var(--green); }
.name-feedback.is-warning { color: var(--gold-ink); }
.give-sel-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.give-sel-bar b { font-size: 13.5px; color: var(--ink); font-variant-numeric: tabular-nums; }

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
  border-radius: var(--r-sm);
  background: var(--tint);
  border: 1px solid transparent;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  overflow-wrap: anywhere;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.choices label:has(input:checked) {
  background: var(--green-wash);
  border-color: rgba(14, 107, 75, 0.35);
  color: var(--green);
  font-weight: 740;
}

.choices input { width: 17px; height: 17px; margin: 0; flex-shrink: 0; accent-color: var(--green); }
.recipient-role { margin-left: auto; padding: 2px 6px; border-radius: 6px; background: var(--gold-wash); color: var(--gold-ink); font-size: 11px; white-space: nowrap; }

.chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }

.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--tint);
  border: 1px solid var(--rule);
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 660;
  white-space: nowrap;
}

.chip:hover { background: var(--tint-hover); color: var(--ink); }
.chip.is-gold { background: var(--gold-wash); border-color: #E5C874; color: var(--gold-ink); }
.chip.is-gold:hover { background: #FCEEBF; }

.amount-stepper { display: flex; align-items: center; gap: 8px; }

.step-btn {
  width: 45px;
  height: 45px;
  flex-shrink: 0;
  border-radius: var(--r-md);
  background: var(--tint);
  border: 1.5px solid var(--rule);
  color: var(--ink);
  font-size: 20px;
  font-weight: 650;
  display: grid;
  place-items: center;
}

.step-btn:hover { background: var(--tint-hover); }
.amount-input { text-align: center; font-size: 21px; font-weight: 820; font-variant-numeric: tabular-nums; }

/* Activity Feed */
.feed-list { display: flex; flex-direction: column; }

.feed-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 6px;
  margin: 0 -6px;
  border-radius: var(--r-sm);
  border-top: 1px solid var(--rule);
}

.feed-item:first-child { border-top: none; padding-top: 4px; }
.feed-item.is-fresh { animation: rowFlash 2.2s var(--ease) both; }
.feed-item.is-voided { opacity: 0.7; }
.feed-main { display: flex; align-items: flex-start; gap: 10px; min-width: 0; flex: 1; }

.feed-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--r-sm);
  background: var(--red-wash);
  color: var(--red);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.feed-icon svg { width: 17px; height: 17px; }
.feed-copy { min-width: 0; flex: 1; }
.feed-name { font-size: 14px; font-weight: 740; overflow-wrap: anywhere; }
.feed-msg { margin-top: 2px; font-size: 13px; color: var(--ink-2); overflow-wrap: anywhere; line-height: 1.45; }
.feed-time { margin-top: 3px; font-size: 11.5px; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.feed-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }

.amount-pill {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  padding: 4px 9px;
  border-radius: 8px;
  background: var(--gold-wash);
  border: 1px solid rgba(230, 164, 25, 0.28);
  color: var(--gold-ink);
  font-size: 12.5px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.amount-pill.is-void { background: var(--red-wash); border-color: rgba(224, 53, 59, 0.24); color: var(--red-deep); text-decoration: line-through; }

/* 2-Column Visual Holiday Gift Shop Grid */
.shop-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.shop-card {
  display: flex;
  flex-direction: column;
  border: 1.5px solid var(--rule);
  border-radius: 16px;
  background: var(--card);
  overflow: hidden;
}

.shop-art {
  height: 64px;
  display: grid;
  place-items: center;
  border-bottom: 1px solid var(--rule);
}

.shop-art svg { width: 28px; height: 28px; }
.sw-0 { background: var(--green-wash); color: var(--green); }
.sw-1 { background: var(--red-wash); color: var(--red); }
.sw-2 { background: var(--cobalt-wash); color: var(--cobalt); }
.sw-3 { background: var(--gold-wash); color: var(--gold-ink); }

.shop-body {
  padding: 11px 12px 12px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.shop-name {
  font-size: 14px;
  font-weight: 760;
  line-height: 1.3;
  color: var(--ink);
  margin-bottom: 4px;
  overflow-wrap: anywhere;
}

.shop-price {
  font-size: 13px;
  font-weight: 820;
  color: var(--gold-ink);
  font-variant-numeric: tabular-nums;
  margin-bottom: 10px;
}

.shop-cta {
  margin-top: auto;
  width: 100%;
  min-height: 34px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 760;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.shop-cta.is-ready { background: var(--red); color: #FFFFFF; }
.shop-cta.is-ready:hover { background: var(--red-deep); }
.shop-cta.is-short { background: var(--tint); color: var(--ink-3); border: 1px solid var(--rule); }

.shop-write { border: 1px solid var(--rule); border-radius: 14px; margin: 0 0 16px; overflow: hidden; background: var(--paper); }
.shop-write > summary { cursor: pointer; padding: 12px 14px; font-size: 14px; font-weight: 760; color: var(--green-deep); }
.shop-write > form { padding: 2px 14px 14px; }
.shop-post-input { display: block; height: auto; min-height: 96px; padding: 10px 12px; line-height: 1.5; resize: vertical; }
.shop-photo-input { max-width: 100%; font: inherit; font-size: 13px; }
.shop-preview, .shop-post-image { display: block; max-width: 100%; width: auto; max-height: 360px; border-radius: 12px; object-fit: contain; margin-top: 10px; }
.shop-preview[hidden] { display: none; }
.shop-post-list { display: grid; gap: 10px; }
.shop-post { border: 1px solid var(--rule); border-radius: 14px; padding: 14px; overflow-wrap: anywhere; }
.shop-post-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.shop-post-top h3 { margin: 0; font-size: 15px; line-height: 1.4; }
.shop-post-meta { margin: 4px 0 0; font-size: 12px; color: var(--ink-2); }
.shop-post-text { margin: 10px 0 0; font-size: 14px; line-height: 1.55; white-space: pre-wrap; }
.shop-post-image:not([src]) { display: none; }

.mission-config, .mission-write, .mission-edit, .mission-qr { border: 1px solid var(--rule); border-radius: 12px; margin-top: 10px; background: var(--paper); overflow: hidden; }
.mission-config > summary, .mission-write > summary, .mission-edit > summary, .mission-qr > summary { padding: 11px 13px; cursor: pointer; font-weight: 750; color: var(--green-deep); }
.mission-admin-form, .mission-write > form, .mission-edit > form { padding: 2px 13px 14px; }
.mission-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.mission-card, .mission-proof { border: 1px solid var(--rule); border-radius: 14px; padding: 14px; margin-top: 10px; overflow-wrap: anywhere; }
.mission-card-top { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
.mission-card-top h3 { margin: 0; font-size: 15px; line-height: 1.4; }
.mission-card-top p, .mission-meta, .mission-card-meta { color: var(--ink-2); font-size: 12.5px; margin: 4px 0 0; }
.mission-reward { flex-shrink: 0; border-radius: 999px; padding: 4px 8px; color: var(--gold-ink); background: var(--gold-wash); font-size: 12px; font-weight: 800; }
.mission-done { margin-top: 10px; color: var(--green); font-size: 13px; font-weight: 760; }
.mission-text { display: block; height: auto; min-height: 82px; padding: 10px 12px; resize: vertical; line-height: 1.5; }
.mission-photo-label { margin-top: 12px; }
.mission-photo-input { max-width: 100%; font: inherit; font-size: 13px; }
.mission-preview, .mission-proof-image { display: block; max-width: 100%; max-height: 360px; border-radius: 12px; object-fit: contain; margin-top: 10px; }
.mission-preview[hidden], .mission-proof-image:not([src]) { display: none; }
.mission-proof-text { margin: 10px 0 0; white-space: pre-wrap; line-height: 1.55; font-size: 14px; }
.mission-proof-actions { display: flex; justify-content: flex-end; margin-top: 10px; }
.mission-qr-body { padding: 0 13px 14px; }
.mission-qr-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.mission-qr-result { margin-top: 10px; font-size: 13px; }
.mission-qr-image { display: block; width: min(100%, 250px); background: white; border: 1px solid var(--rule); border-radius: 8px; }
.mission-stamp-effect { position: fixed; z-index: 1200; left: 50%; top: 40%; transform: translate(-50%, -50%) rotate(-9deg); border: 4px double var(--red); border-radius: 14px; padding: 14px 20px; background: rgba(255,253,248,.96); color: var(--red); font-size: 23px; font-weight: 900; box-shadow: 0 8px 24px #0002; pointer-events: none; animation: mission-stamp 1.6s both; }
@keyframes mission-stamp { 0% { opacity: 0; transform: translate(-50%,-50%) rotate(-9deg) scale(2); } 24%, 75% { opacity: 1; transform: translate(-50%,-50%) rotate(-9deg) scale(1); } 100% { opacity: 0; transform: translate(-50%,-58%) rotate(-9deg) scale(1); } }
@media (prefers-reduced-motion: reduce) { .mission-stamp-effect { animation: none; } }

/* Orders, Hall of Fame, Title Track */
.list-stack { display: flex; flex-direction: column; }

.list-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid var(--rule);
}

.list-row:first-child { border-top: none; padding-top: 2px; }
.list-row:last-child { padding-bottom: 2px; }
.list-row-copy { min-width: 0; flex: 1; overflow-wrap: anywhere; }
.list-row-title { font-size: 14.5px; font-weight: 740; color: var(--ink); }
.list-row-meta { font-size: 12.5px; color: var(--ink-2); margin-top: 2px; }
.list-row-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }

.state-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 780;
}

.state-badge.is-wait { background: var(--gold-wash); color: var(--gold-ink); }
.state-badge.is-done { background: var(--green-wash); color: var(--green); }
.state-badge.is-refund { background: var(--red-wash); color: var(--red-deep); }

.title-tiers {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin: 12px 0 10px;
}

.tier-pill {
  text-align: center;
  padding: 8px 4px;
  border-radius: var(--r-sm);
  background: var(--tint);
  border: 1px solid var(--rule);
  font-size: 11.5px;
  font-weight: 660;
  color: var(--ink-2);
}

.tier-pill b { display: block; font-size: 12.5px; color: var(--ink); margin-bottom: 1px; }
.tier-pill.is-reached { background: var(--gold-wash); border-color: #E5C874; color: var(--gold-ink); }
.tier-pill.is-current { background: var(--ink); border-color: var(--ink); color: #FFFFFF; }
.tier-pill.is-current b { color: var(--gold-bright); }

.staff-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.staff-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--cobalt-wash);
  color: var(--cobalt);
  font-size: 12.5px;
  font-weight: 700;
}

.form-divider { border: 0; border-top: 1px solid var(--rule); margin: 18px 0; }

/* Collapsible Editorial Drawers */
.tool-drawer {
  background: var(--card);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-sm);
  margin-bottom: 10px;
  overflow: hidden;
}

.tool-drawer > summary {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 15px 16px;
  cursor: pointer;
  font-size: 15.5px;
  font-weight: 780;
  color: var(--ink);
  user-select: none;
}

.tool-drawer > summary::-webkit-details-marker { display: none; }
.tool-drawer > summary:hover { background: var(--paper); }

.drawer-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.drawer-left svg { width: 19px; height: 19px; flex-shrink: 0; }

.drawer-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.drawer-meta {
  padding: 3px 8px;
  border-radius: 7px;
  background: var(--tint);
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 720;
  font-variant-numeric: tabular-nums;
}

.drawer-chev {
  width: 16px;
  height: 16px;
  color: var(--ink-3);
  transition: transform 0.2s var(--ease);
}

.tool-drawer[open] .drawer-chev { transform: rotate(180deg); color: var(--ink); }

.drawer-body {
  padding: 14px 16px 16px;
  border-top: 1px solid var(--rule);
}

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
  border: 1.5px dashed var(--rule-strong);
  background: var(--tint);
  cursor: pointer;
}

.dropzone:hover, .dropzone.is-drag { border-color: var(--cobalt); background: var(--cobalt-wash); }
.dropzone input[type="file"] { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }

.dropzone-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--r-sm);
  background: var(--card);
  border: 1px solid var(--rule);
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
  padding: 13px 15px;
  border-radius: var(--r-md);
  background: var(--green-deep);
  color: #FFFFFF;
  margin-bottom: 14px;
}

.settings-preview small { display: block; font-size: 10.5px; letter-spacing: 0.14em; color: var(--gold-bright); margin-bottom: 2px; }
.settings-preview strong { font-size: 17px; font-weight: 780; }

.settings-preview-unit {
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.14);
  color: var(--gold-bright);
  font-size: 12.5px;
  font-weight: 760;
  white-space: nowrap;
}

/* Empty State */
.empty-state { padding: 22px 12px; text-align: center; color: var(--ink-2); font-size: 13.5px; }
.empty-illus { width: 92px; height: 92px; object-fit: contain; display: block; margin: 0 auto 8px; }
.empty-state svg { width: 28px; height: 28px; margin: 0 auto 8px; display: block; color: var(--ink-3); }

/* Modal / Bottom Sheet */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(20, 28, 25, 0.52);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-card {
  width: min(100%, 400px);
  background: var(--paper);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-xl);
  padding: 22px;
  box-shadow: var(--shadow-float);
  animation: cardIn 0.24s var(--ease) both;
}

.modal-illus { width: 84px; height: 84px; object-fit: contain; display: block; margin: 0 auto 8px; }
.modal-title { margin: 0 0 4px; font-size: 19px; font-weight: 800; text-align: center; }
.modal-sub { margin: 0 0 14px; font-size: 13.5px; color: var(--ink-2); text-align: center; }

.modal-summary {
  background: var(--card);
  border: 1px solid var(--rule);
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
  border-top: 1px solid var(--rule);
}

.modal-row:first-child { border-top: none; padding-top: 0; }
.modal-row:last-child { padding-bottom: 0; }
.modal-row span { color: var(--ink-3); flex-shrink: 0; }
.modal-row strong { text-align: right; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.modal-row strong.modal-list { max-height: 6em; overflow-y: auto; }

.modal-actions { display: grid; grid-template-columns: 1fr 1.35fr; gap: 10px; }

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
  padding: 10px 15px;
  border-radius: var(--r-md);
  background: var(--ink);
  color: #FFFFFF;
  font-size: 13.5px;
  font-weight: 680;
  box-shadow: var(--shadow-float);
  animation: toastIn 0.28s var(--ease) both;
}

.toast-pill.is-celebrate { background: var(--green-deep); color: var(--gold-bright); border: 1px solid rgba(255, 212, 71, 0.45); }
.toast-pill.is-ok { background: var(--green); color: #FFFFFF; }
.toast-pill.is-error { background: var(--red-deep); color: #FFFFFF; }
.toast-pill svg { width: 17px; height: 17px; flex-shrink: 0; }

/* Responsive Breakpoints */
@media (min-width: 900px) {
  .app-shell.is-narrow { padding: 24px 0 42px; }
  .mobile-topbar, .bottom-nav { display: none; }
  .desktop-topbar { display: flex; }
}

@media (max-width: 560px) {
  .modal-backdrop { align-items: flex-end; padding: 0; }
  .modal-card { width: 100%; border-radius: 22px 22px 0 0; padding: 22px 18px 28px; }
}

@media (max-width: 390px) {
  .wallet-ticket-top { grid-template-columns: minmax(0, 1fr) 98px; }
  .ticket-stub img { width: 76px; height: 76px; }
  .studio-art { width: 72px; height: 72px; }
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
