// Included inside the wallet client closure.
export const RECOVERY_CLIENT_SOURCE = String.raw`
  function recoveryPanel(d) {
    const digits = d.recoveryLast4 || '';
    return '<section class="panel anim-in d3"><div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.shield + '<span>비밀번호 찾기 설정</span></h2></div>' +
      '<span class="count-pill">' + (digits ? '등록됨 · 끝 ' + esc(digits) : '등록 전') + '</span></div>' +
      (digits ? '<p class="panel-sub"><strong>' + (d.recoveryThisDevice ? '이 기기에서 비밀번호 찾기를 사용할 수 있어요.' : '이 기기는 아직 등록되지 않았어요.') + '</strong></p>' : '') +
      '<p class="panel-sub">번호를 미리 등록한 기기·브라우저에서 90일 동안 비밀번호를 바꿀 수 있어요. 해당 기기에서 다시 로그인하면 기간이 연장돼요. 문자는 보내지 않아요.</p>' +
      '<p class="panel-sub">다른 기기에서도 쓰려면 그 기기로 로그인해 이 번호를 등록해 주세요. 최대 5개까지 등록할 수 있어요. 공용 기기에는 등록하지 마세요. 새 번호를 저장하면 이전 기기의 등록이 해제돼요.</p>' +
      '<p class="panel-sub">등록한 기기를 쓸 수 없거나 브라우저 데이터를 지웠다면 관리자에게 초기화를 요청해 주세요.</p>' +
      '<details class="mission-config"><summary>' + (digits ? '휴대폰 번호·기기 등록 또는 변경' : '휴대폰 번호 등록') + '</summary>' +
      '<form class="mission-admin-form" data-op-form="recoveryEnroll">' +
      fieldHtml({ name:'phone', label:'휴대폰 번호', type:'tel', extra:'inputmode="tel" autocomplete="tel" maxlength="13" placeholder="01012345678"' }) +
      fieldHtml({ name:'phoneRepeat', label:'휴대폰 번호 다시 입력', type:'tel', extra:'inputmode="tel" autocomplete="off" maxlength="13" placeholder="번호를 한 번 더 입력"' }) +
      fieldHtml({ name:'p', label:'현재 비밀번호 4자리', type:'password', isPw:true, extra:'inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="current-password" placeholder="현재 비밀번호"' }) +
      '<button type="submit" class="btn btn-ink">번호 저장</button></form></details>' +
      (digits ? '<details class="mission-config"><summary>등록한 번호 삭제</summary><form class="mission-admin-form" data-op-form="recoveryRemove">' +
        '<p class="panel-sub">삭제하면 이 번호와 기기를 이용한 비밀번호 찾기가 꺼져요.</p>' +
        fieldHtml({ name:'p', label:'현재 비밀번호 4자리', type:'password', isPw:true, extra:'inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="current-password" placeholder="현재 비밀번호"' }) +
        '<button type="submit" class="btn btn-secondary">등록한 번호 삭제</button></form></details>' : '') + '</section>';
  }
`;
