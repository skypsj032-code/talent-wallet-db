export const MISSION_CLIENT_SOURCE = String.raw`
  let missionEpoch = 0;
  let missionRetry = null;
  let missionImageObserver = null;
  let missionQrPending = null;
  let missionQrPrompted = false;
  let missionQrPrompting = false;
  const missionQrUrls = new Map();
  const missionImageUrls = new Map();
  const missionPreviewUrls = new Map();

  try {
    const value = new URLSearchParams(location.hash.slice(1)).get('missionQr');
    const match = value && value.match(/^(prayer|[a-f0-9-]{36})\.([a-f0-9-]{36})$/);
    if (match) {
      missionQrPending = { missionId: match[1], code: match[2], requestId: crypto.randomUUID() };
      sessionStorage.setItem('missionQrPending', JSON.stringify(missionQrPending));
      history.replaceState(null, '', location.pathname + location.search);
    } else {
      const stored = JSON.parse(sessionStorage.getItem('missionQrPending') || 'null');
      if (stored && /^(prayer|[a-f0-9-]{36})$/.test(stored.missionId) && /^[a-f0-9-]{36}$/.test(stored.code) && /^[a-f0-9-]{36}$/.test(stored.requestId)) missionQrPending = stored;
    }
  } catch { missionQrPending = null; }

  function clearMissionQrPending() {
    missionQrPending = null; missionQrPrompted = false;
    sessionStorage.removeItem('missionQrPending');
  }

  function clearMissionImages() {
    missionEpoch++;
    if (missionImageObserver) missionImageObserver.disconnect();
    missionImageObserver = null;
    for (const url of missionImageUrls.values()) URL.revokeObjectURL(url);
    for (const url of missionPreviewUrls.values()) URL.revokeObjectURL(url);
    for (const url of missionQrUrls.values()) URL.revokeObjectURL(url);
    missionImageUrls.clear(); missionPreviewUrls.clear(); missionRetry = null;
    missionQrUrls.clear();
  }

  function missionForm(m, fresh = false) {
    const ident = fresh ? '' : m.id;
    const field = 'mission-' + (ident || 'new') + '-';
    return '<form class="mission-admin-form" data-op-form="saveMission">' +
      '<input type="hidden" name="id" value="' + esc(ident) + '">' +
      '<div class="field"><label class="field-label" for="' + esc(field) + 'title"><span>미션 이름</span></label><input class="input" id="' + esc(field) + 'title" name="title" maxlength="40" value="' + esc(m.title || '') + '" placeholder="예) 말씀 읽기" required></div>' +
      '<div class="field"><label class="field-label" for="' + esc(field) + 'description"><span>안내</span></label><input class="input" id="' + esc(field) + 'description" name="description" maxlength="200" value="' + esc(m.description || '') + '" placeholder="인증할 내용을 적어 주세요"></div>' +
      '<div class="mission-form-grid"><div class="field"><label class="field-label" for="' + esc(field) + 'reward"><span>인증 보상</span></label><input class="input" id="' + esc(field) + 'reward" type="number" name="reward" min="0" max="99999" value="' + (m.reward || 0) + '" inputmode="numeric" required></div>' +
      '<div class="field"><label class="field-label" for="' + esc(field) + 'frequency"><span>인증 횟수</span></label><select class="select" id="' + esc(field) + 'frequency" name="frequency"><option value="daily"' + (m.frequency === 'daily' ? ' selected' : '') + '>하루 1회</option><option value="once"' + (m.frequency === 'once' ? ' selected' : '') + '>사람당 1회</option></select></div></div>' +
      '<div class="field"><label class="field-label" for="' + esc(field) + 'method"><span>인증 방식</span></label><select class="select" id="' + esc(field) + 'method" name="method"><option value="proof"' + ((m.method || 'proof') === 'proof' ? ' selected' : '') + '>글 또는 사진</option><option value="qr"' + (m.method === 'qr' ? ' selected' : '') + '>현장 QR</option><option value="both"' + (m.method === 'both' ? ' selected' : '') + '>글·사진 또는 QR</option></select></div>' +
      '<label class="check-row"><input type="checkbox" name="enabled" value="yes"' + (m.enabled ? ' checked' : '') + '><span>부서원에게 보여주고 인증받기</span></label>' +
      '<button class="btn btn-ink" type="submit">' + (fresh ? '미션 추가' : '미션 설정 저장') + '</button></form>';
  }

  function missionSettings(d) {
    return '<p class="panel-sub">미션별로 보상과 인증 횟수를 정하고 켜거나 끌 수 있어요. 켜기 전에 보상을 입력해 주세요.</p>' +
      d.missions.map((m) => '<details class="mission-config"><summary>' + esc(m.title) + ' · ' + (m.enabled ? '켜짐' : '숨김') + '</summary>' + missionForm(m) + '</details>').join('') +
      '<details class="mission-config"><summary>새 미션 추가</summary>' + missionForm({ frequency: 'daily' }, true) + '</details>';
  }

  function missionsPanel(d) {
    return '<section class="panel anim-in d2"><div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.check + '<span>미션 인증</span></h2></div>' +
      '<button class="btn-sm is-pine" type="button" id="mission-refresh">새로고침</button></div>' +
      '<p class="panel-sub">인증하면 설정된 달란트를 받아요. 인증 내용과 사진은 로그인한 부서원이 볼 수 있어요.</p>' +
      '<div id="mission-list"><div class="empty-state">미션을 불러오는 중이에요.</div></div></section>' +
      '<section class="panel anim-in d3"><div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.gift + '<span>함께한 인증</span></h2></div></div>' +
      '<div id="mission-feed" class="mission-feed"><div class="empty-state">인증 기록을 불러오는 중이에요.</div></div></section>';
  }

  function missionClaimed(mission, data) {
    return data.mine.some((x) => x.mission_id === mission.id && (mission.frequency === 'once' || x.period === 'once' || x.period === data.today));
  }

  function proofForm(mission) {
    const field = 'mission-claim-' + mission.id + '-';
    return '<details class="mission-write"><summary>인증하기 · +' + mission.reward.toLocaleString('ko-KR') + ' ' + esc(last.unit) + '</summary>' +
      '<form data-op-form="missionClaim" data-mission-id="' + esc(mission.id) + '">' +
      '<label class="field-label" for="' + esc(field) + 'body"><span>인증 글</span><span class="field-hint">글 또는 사진 중 하나</span></label><textarea class="input mission-text" id="' + esc(field) + 'body" name="body" maxlength="1000" rows="3" placeholder="오늘의 인증을 남겨 주세요"></textarea>' +
      '<label class="field-label mission-photo-label" for="' + esc(field) + 'photo"><span>사진 한 장</span><span class="field-hint">선택</span></label><input class="mission-photo-input" id="' + esc(field) + 'photo" type="file" name="photo" accept="image/*"><img class="mission-preview" alt="선택한 사진 미리보기" hidden>' +
      '<label class="check-row"><input type="checkbox" name="consent" value="yes" required><span>이름과 인증 내용·사진이 로그인한 부서원에게 공개되는 데 동의해요.</span></label>' +
      '<button class="btn btn-pine" type="submit">인증하고 달란트 받기</button></form></details>';
  }

  function proofEditForm(proof) {
    const field = 'mission-edit-' + proof.id + '-';
    return '<details class="mission-edit"><summary>인증 수정</summary><form data-op-form="missionEdit" data-proof-id="' + esc(proof.id) + '">' +
      '<label class="field-label" for="' + esc(field) + 'body"><span>인증 글</span></label><textarea class="input mission-text" id="' + esc(field) + 'body" name="body" maxlength="1000" rows="3">' + esc(proof.body) + '</textarea>' +
      '<label class="field-label mission-photo-label" for="' + esc(field) + 'photo"><span>사진 교체</span><span class="field-hint">선택</span></label><input class="mission-photo-input" id="' + esc(field) + 'photo" type="file" name="photo" accept="image/*"><img class="mission-preview" alt="선택한 사진 미리보기" hidden>' +
      (proof.hasImage ? '<label class="check-row"><input type="checkbox" name="removePhoto" value="yes"><span>기존 사진 삭제</span></label>' : '') +
      '<label class="check-row"><input type="checkbox" name="consent" value="yes" required><span>수정한 인증을 로그인한 부서원에게 공개하는 데 동의해요.</span></label>' +
      '<button class="btn btn-ink" type="submit">수정 저장</button></form></details>';
  }

  function missionQrTools(m) {
    return '<details class="mission-qr"><summary>현장 QR 관리</summary><div class="mission-qr-body">' +
      '<p class="panel-sub">QR은 10분 동안 유효해요. 사진이나 링크가 공유되면 다른 곳에서도 인증할 수 있어요.</p>' +
      '<div class="mission-qr-actions"><button type="button" class="btn-sm is-pine" data-mission-qr="' + esc(m.id) + '" data-qr-action="issue">QR 발급·새로고침</button>' +
      '<button type="button" class="btn-sm is-berry" data-mission-qr="' + esc(m.id) + '" data-qr-action="close">QR 종료</button></div>' +
      '<div class="mission-qr-result" data-qr-result="' + esc(m.id) + '"></div></div></details>';
  }

  async function refreshMissionProofs(force = false) {
    const list = document.getElementById('mission-list'), feed = document.getElementById('mission-feed');
    if (!list || !feed || !sessionStorage.talentKey || (!force && document.querySelector('.mission-write[open], .mission-edit[open], .mission-qr[open]'))) return;
    const epoch = ++missionEpoch, token = sessionStorage.talentKey;
    try {
      const response = await fetch('/missions/proofs', { headers: { Authorization: 'Bearer ' + token } });
      const data = await response.json();
      if (epoch !== missionEpoch || !list.isConnected || sessionStorage.talentKey !== token) return;
      if (!response.ok || data.error) throw new Error(data.error || '인증 기록을 불러오지 못했어요.');
      list.innerHTML = last.missions.length ? last.missions.map((m) => {
        const done = missionClaimed(m, data), period = m.frequency === 'daily' ? '하루 1회' : '사람당 1회';
        return '<article class="mission-card"><div class="mission-card-top"><div><h3>' + esc(m.title) + '</h3><p>' + esc(m.description || '') + '</p></div>' +
          '<span class="mission-reward">+' + m.reward.toLocaleString('ko-KR') + ' ' + esc(last.unit) + '</span></div>' +
          '<div class="mission-card-meta">' + esc(period) + (last.admin && !m.enabled ? ' · 사용자에게 숨김' : '') + '</div>' +
          (last.admin ? (m.enabled && ['qr', 'both'].includes(m.method) ? missionQrTools(m) : '') : done ? '<div class="mission-done">✓ 인증 완료</div>' :
            (['proof', 'both'].includes(m.method) ? proofForm(m) : '') + (['qr', 'both'].includes(m.method) ? '<p class="mission-card-meta">관리자가 보여주는 QR을 휴대폰 카메라로 찍어 인증할 수 있어요.</p>' + (missionQrPending?.missionId === m.id ? '<button type="button" class="btn-sm is-pine" data-mission-qr-claim="yes">QR 인증 계속하기</button>' : '') : '')) + '</article>';
      }).join('') : '<div class="empty-state">지금 진행 중인 미션이 없어요.</div>';
      feed.innerHTML = data.proofs.length ? data.proofs.map((p) =>
        '<article class="mission-proof"><div class="mission-card-top"><div><h3>' + esc(p.title) + '</h3><p class="mission-meta">' + esc(p.author) + ' · ' + esc(stamp(p.createdAt)) + '</p></div>' +
        '<span class="mission-reward">' + (p.rewardVoided ? '보상 회수' : '+' + p.reward.toLocaleString('ko-KR') + ' ' + esc(last.unit)) + '</span></div>' +
        (p.kind === 'qr' ? '<p class="mission-card-meta">✓ QR 인증</p>' : '') + (p.body ? '<p class="mission-proof-text">' + esc(p.body) + '</p>' : '') +
        (p.hasImage ? '<img class="mission-proof-image" data-mission-image="' + esc(p.id) + '" data-image-version="' + esc(p.imageVersion) + '" alt="' + esc(p.title) + ' 인증 사진" loading="lazy">' : '') +
        '<div class="mission-proof-actions">' + (p.canDelete ? '<button type="button" class="btn-sm is-berry" data-mission-delete="' + esc(p.id) + '">삭제</button>' : '') + '</div>' +
        (p.mine && p.kind !== 'qr' ? proofEditForm(p) : '') + '</article>'
      ).join('') : '<div class="empty-state">아직 올라온 인증이 없어요.</div>';
      if (missionImageObserver) missionImageObserver.disconnect();
      missionImageObserver = null;
      const present = new Set(data.proofs.filter((p) => p.hasImage).map((p) => p.id + ':' + p.imageVersion));
      for (const [key, value] of missionImageUrls) if (!present.has(key)) { URL.revokeObjectURL(value); missionImageUrls.delete(key); }
      for (const value of missionPreviewUrls.values()) URL.revokeObjectURL(value);
      missionPreviewUrls.clear();
      const loadImage = (image) => {
        const id = image.dataset.missionImage, cacheKey = id + ':' + image.dataset.imageVersion;
        if (missionImageUrls.has(cacheKey)) { image.src = missionImageUrls.get(cacheKey); return; }
        fetch('/missions/proofs/' + encodeURIComponent(id) + '/image', { headers: { Authorization: 'Bearer ' + token } })
          .then((r) => { if (!r.ok) throw new Error('image'); return r.blob(); })
          .then((blob) => { if (sessionStorage.talentKey !== token || epoch !== missionEpoch) return; let url = missionImageUrls.get(cacheKey); if (!url) { url = URL.createObjectURL(blob); missionImageUrls.set(cacheKey, url); } if (image.isConnected) image.src = url; })
          .catch(() => { if (image.isConnected) image.alt = '사진을 불러오지 못했어요.'; });
      };
      if ('IntersectionObserver' in window) {
        missionImageObserver = new IntersectionObserver((entries, observer) => { for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); loadImage(entry.target); } }, { rootMargin: '250px' });
      }
      for (const image of feed.querySelectorAll('[data-mission-image]')) { if (missionImageObserver) missionImageObserver.observe(image); else loadImage(image); }
    } catch (error) { if (epoch === missionEpoch && feed.isConnected) feed.textContent = error.message || '인증 기록을 불러오지 못했어요.'; }
  }

  function previewMissionPhoto(input) {
    const preview = input.parentElement?.querySelector('.mission-preview');
    const old = missionPreviewUrls.get(input);
    if (old) URL.revokeObjectURL(old);
    missionPreviewUrls.delete(input);
    if (!preview) return;
    if (!input.files?.length) { preview.hidden = true; preview.removeAttribute('src'); return; }
    const url = URL.createObjectURL(input.files[0]); missionPreviewUrls.set(input, url); preview.src = url; preview.hidden = false;
  }

  function showMissionStamp() {
    const stamp = document.createElement('div');
    stamp.className = 'mission-stamp-effect'; stamp.setAttribute('role', 'status');
    stamp.textContent = '✓ 인증 완료'; document.body.append(stamp);
    setTimeout(() => stamp.remove(), 1600);
  }

  async function manageMissionQr(button) {
    if (busy || !last?.admin) return;
    const id = button.dataset.missionQr, action = button.dataset.qrAction;
    const result = button.closest('.mission-qr-body')?.querySelector('.mission-qr-result');
    const token = sessionStorage.talentKey;
    if (missionQrUrls.has(id)) { URL.revokeObjectURL(missionQrUrls.get(id)); missionQrUrls.delete(id); }
    if (result) result.textContent = action === 'issue' ? 'QR을 발급하고 있어요…' : 'QR을 종료하고 있어요…';
    busy = true; button.disabled = true;
    try {
      const response = await fetch('/missions/qr', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify({ missionId: id, action }) });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || 'QR을 처리하지 못했어요.');
      if (sessionStorage.talentKey !== token || !result?.isConnected) return;
      result.replaceChildren();
      if (action === 'issue') {
        const image = document.createElement('img'), label = document.createElement('p');
        const objectUrl = URL.createObjectURL(new Blob([data.svg], { type: 'image/svg+xml' }));
        missionQrUrls.set(id, objectUrl); image.src = objectUrl; image.alt = '미션 인증 QR 코드'; image.className = 'mission-qr-image';
        label.className = 'mission-card-meta'; label.textContent = stamp(data.expiresAt) + '까지 유효';
        result.append(image, label);
      } else result.textContent = 'QR을 종료했어요.';
    } catch (error) {
      if (result?.isConnected) result.textContent = '상태를 확인할 수 없어요. QR을 다시 발급해 주세요.';
      note(error.message || 'QR을 처리하지 못했어요.', 'error');
    } finally { busy = false; if (button.isConnected) button.disabled = false; }
  }

  async function claimPendingMissionQr() {
    if (!missionQrPending || !last || busy || missionQrPrompting) return;
    if (last.admin) { clearMissionQrPending(); return note('QR은 부서원 계정으로 인증해 주세요.', 'error'); }
    const pending = missionQrPending, mission = last.missions.find((m) => m.id === pending.missionId && ['qr', 'both'].includes(m.method));
    if (!mission) { clearMissionQrPending(); return note('지금은 이 QR 미션을 인증할 수 없어요.', 'error'); }
    missionQrPrompting = true;
    try {
      const ok = await confirmModal({
        title: 'QR 미션 인증',
        subtitle: '인증하면 이름과 QR 인증 기록이 로그인한 부서원에게 공개돼요. 공개에 동의하고 인증할까요?',
        rows: [{ label: '미션', value: mission.title }, { label: '보상', value: mission.reward + ' ' + last.unit }],
        confirmLabel: '동의하고 인증', confirmClass: 'btn-pine'
      });
      if (!ok) { clearMissionQrPending(); return; }
      if (missionQrPending !== pending || !sessionStorage.talentKey || busy) return;
      const token = sessionStorage.talentKey, form = new FormData();
      form.set('missionId', pending.missionId); form.set('kind', 'qr'); form.set('code', pending.code);
      form.set('requestId', pending.requestId); form.set('body', ''); form.set('consent', 'yes');
      busy = true;
      const response = await fetch('/missions/claim', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || 'QR 인증을 처리하지 못했어요.');
      if (sessionStorage.talentKey !== token) return;
      clearMissionQrPending();
      if (!data.already) showMissionStamp();
      busy = false; await call('view'); await refreshMissionProofs(true);
      note(data.already ? '이미 처리된 인증을 확인했어요.' : 'QR 인증 완료! 달란트를 받았어요.', 'ok');
    } catch (error) {
      note(error.message || '인증 결과를 확인하고 다시 시도해 주세요.', 'error');
    } finally { busy = false; missionQrPrompting = false; }
  }

  async function submitMission(form, editing = false) {
    if (busy) return;
    const body = form.elements.body.value.trim(), file = form.elements.photo.files?.[0];
    if (!form.elements.consent.checked) return note('인증 내용 공개에 동의해 주세요.', 'error');
    if (!editing && !body && !file) return note('인증 글이나 사진을 하나 이상 올려 주세요.', 'error');
    const token = sessionStorage.talentKey, missionId = form.dataset.missionId, proofId = form.dataset.proofId;
    const fingerprint = JSON.stringify([missionId, body, file?.name || '', file?.size || 0, file?.lastModified || 0]);
    const requestId = editing ? '' : missionRetry?.fingerprint === fingerprint ? missionRetry.id : crypto.randomUUID();
    if (!editing) missionRetry = { fingerprint, id: requestId };
    busy = true;
    const button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = '저장 중…'; }
    try {
      const upload = new FormData(); upload.set('body', body); upload.set('consent', 'yes');
      if (!editing) { upload.set('missionId', missionId); upload.set('requestId', requestId); }
      if (editing && form.elements.removePhoto?.checked) upload.set('removePhoto', 'yes');
      const photo = await prepareShopPhoto(file); if (photo) upload.set('photo', photo, 'mission-photo.jpg');
      const response = await fetch(editing ? '/missions/proofs/' + encodeURIComponent(proofId) : '/missions/claim', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: upload });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || '인증을 저장하지 못했어요.');
      if (sessionStorage.talentKey !== token) return;
      missionRetry = null;
      if (editing) { await refreshMissionProofs(true); note('인증 내용을 수정했어요.', 'ok'); }
      else { if (!data.already) showMissionStamp(); busy = false; await call('view'); await refreshMissionProofs(true); note(data.already ? '이미 처리된 인증을 확인했어요.' : '인증 완료! 달란트를 받았어요.', 'ok'); }
    } catch (error) { note(error.message || '인증 결과를 확인하고 다시 시도해 주세요.', 'error'); }
    finally { busy = false; if (button?.isConnected) { button.disabled = false; button.textContent = editing ? '수정 저장' : '인증하고 달란트 받기'; } }
  }

  async function deleteMissionProof(id) {
    const ok = await confirmModal({ title: '인증 글 삭제', subtitle: '글과 사진을 삭제해요. 이미 받은 달란트와 인증 횟수는 유지돼요.', confirmLabel: '삭제', confirmClass: 'btn-berry' });
    if (!ok || busy) return;
    busy = true;
    try {
      const response = await fetch('/missions/proofs/' + encodeURIComponent(id), { method: 'DELETE', headers: { Authorization: 'Bearer ' + sessionStorage.talentKey } });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || '인증을 삭제하지 못했어요.');
      await refreshMissionProofs(true); note('인증 글을 삭제했어요.', 'ok');
    } catch (error) { note(error.message || '인증을 삭제하지 못했어요.', 'error'); }
    finally { busy = false; }
  }
`;
