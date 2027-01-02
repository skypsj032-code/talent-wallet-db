// Included inside the wallet client closure; all user content is escaped before rendering.
export const SHOP_CLIENT_SOURCE = String.raw`
  let shopEpoch = 0;
  let shopPreviewUrl = '';
  let shopImageObserver = null;
  const shopImageUrls = new Map();

  function clearShopImages() {
    shopEpoch++;
    if (shopImageObserver) shopImageObserver.disconnect();
    shopImageObserver = null;
    for (const url of shopImageUrls.values()) URL.revokeObjectURL(url);
    shopImageUrls.clear();
    if (shopPreviewUrl) URL.revokeObjectURL(shopPreviewUrl);
    shopPreviewUrl = '';
  }

  function shopPostsPanel(d) {
    const canPost = d.admin || ['부장', '조장', '헬퍼'].includes(d.staff);
    return '<section class="panel anim-in d2 shop-post-panel">' +
      '<div class="panel-head"><div class="panel-title-wrap"><h2 class="panel-title">' + ICONS.gift + '<span>상점 이야기</span></h2></div>' +
      '<button type="button" class="btn-sm is-pine" id="shop-refresh">새로고침</button></div>' +
      (canPost ? '<details class="shop-write"><summary>글과 사진 올리기</summary>' +
        '<form id="shopPost">' +
        '<div class="field"><label class="field-label" for="shop-title"><span>제목</span></label><input class="input" id="shop-title" name="title" maxlength="60" placeholder="예) 이번 주 상점 안내" required></div>' +
        '<div class="field"><label class="field-label" for="shop-body"><span>내용</span></label><textarea class="input shop-post-input" id="shop-body" name="body" maxlength="2000" rows="4" placeholder="부서원들에게 전할 내용을 적어 주세요" required></textarea></div>' +
        '<div class="field"><label class="field-label" for="shop-photo"><span>사진 한 장</span><span class="field-hint">선택</span></label>' +
        '<input class="shop-photo-input" id="shop-photo" name="photo" type="file" accept="image/*"><img id="shop-preview" class="shop-preview" alt="선택한 사진 미리보기" hidden>' +
        '<p class="panel-sub">글과 사진은 로그인한 부서원에게 보여요.</p></div>' +
        '<button type="submit" class="btn btn-pine">상점에 글 올리기</button></form></details>' : '') +
      '<div id="shop-post-list" class="shop-post-list" aria-live="polite"><div class="empty-state">글을 불러오는 중이에요.</div></div></section>';
  }

  async function refreshShopPosts() {
    const list = document.getElementById('shop-post-list');
    if (!list || !sessionStorage.talentKey) return;
    const epoch = ++shopEpoch, token = sessionStorage.talentKey;
    try {
      const response = await fetch('/shop/posts', { headers: { Authorization: 'Bearer ' + token } });
      const data = await response.json();
      if (epoch !== shopEpoch || !list.isConnected || sessionStorage.talentKey !== token) return;
      if (!response.ok || data.error) throw new Error(data.error || '글을 불러오지 못했어요.');
      list.innerHTML = data.posts.length ? data.posts.map((post) =>
        '<article class="shop-post"><div class="shop-post-top"><div><h3>' + esc(post.title) + '</h3>' +
        '<p class="shop-post-meta">' + esc(post.author) + ' · ' + esc(stamp(post.createdAt)) + '</p></div>' +
        (post.canDelete ? '<button class="btn-sm is-berry" type="button" data-shop-delete="' + esc(post.id) + '">삭제</button>' : '') + '</div>' +
        '<p class="shop-post-text">' + esc(post.body) + '</p>' +
        (post.hasImage ? '<img class="shop-post-image" data-shop-image="' + esc(post.id) + '" alt="' + esc(post.title) + ' 사진" loading="lazy">' : '') + '</article>'
      ).join('') : '<div class="empty-state">아직 상점에 올라온 글이 없어요.</div>';
      if (shopImageObserver) shopImageObserver.disconnect();
      shopImageObserver = null;
      const loadImage = (image) => {
        const id = image.dataset.shopImage;
        if (shopImageUrls.has(id)) { image.src = shopImageUrls.get(id); return; }
        fetch('/shop/posts/' + encodeURIComponent(id) + '/image', { headers: { Authorization: 'Bearer ' + token } })
          .then((result) => { if (!result.ok) throw new Error('image'); return result.blob(); })
          .then((blob) => {
            if (sessionStorage.talentKey !== token) return;
            let url = shopImageUrls.get(id);
            if (!url) { url = URL.createObjectURL(blob); shopImageUrls.set(id, url); }
            if (image.isConnected && epoch === shopEpoch) image.src = url;
          }).catch(() => { if (image.isConnected) image.alt = '사진을 불러오지 못했어요.'; });
      };
      if ('IntersectionObserver' in window) {
        shopImageObserver = new IntersectionObserver((entries, observer) => {
          for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); loadImage(entry.target); }
        }, { rootMargin: '250px' });
      }
      for (const image of list.querySelectorAll('[data-shop-image]')) {
        if (shopImageObserver) shopImageObserver.observe(image); else loadImage(image);
      }
    } catch (error) {
      if (epoch === shopEpoch && list.isConnected) list.textContent = error.message || '상점 글을 불러오지 못했어요.';
    }
  }

  function previewShopPhoto(input) {
    const preview = document.getElementById('shop-preview');
    if (shopPreviewUrl) URL.revokeObjectURL(shopPreviewUrl);
    shopPreviewUrl = '';
    if (!preview) return;
    if (!input.files?.length) { preview.hidden = true; preview.removeAttribute('src'); return; }
    shopPreviewUrl = URL.createObjectURL(input.files[0]);
    preview.src = shopPreviewUrl;
    preview.hidden = false;
  }

  async function prepareShopPhoto(file) {
    if (!file || !file.size) return null;
    if (!file.type.startsWith('image/')) throw new Error('사진 파일을 선택해 주세요.');
    const url = URL.createObjectURL(file);
    const image = new Image();
    try {
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('이 사진을 열 수 없어요. 다른 사진을 선택해 주세요.')); image.src = url; });
      let scale = Math.min(1, 1600 / image.naturalWidth, 1600 / image.naturalHeight);
      const canvas = document.createElement('canvas'), context = canvas.getContext('2d');
      if (!context || !image.naturalWidth || !image.naturalHeight) throw new Error('사진을 준비하지 못했어요.');
      for (let i = 0; i < 4; i++) {
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', i < 2 ? 0.82 - i * 0.12 : 0.62));
        if (blob && blob.size <= 900000) return blob;
        scale *= 0.8;
      }
      throw new Error('사진이 너무 커요. 다른 사진을 선택해 주세요.');
    } finally { URL.revokeObjectURL(url); }
  }

  async function submitShopPost(form) {
    if (busy) return;
    const title = form.elements.title.value.trim(), body = form.elements.body.value.trim();
    if (!title || !body) return note('제목과 내용을 입력해 주세요.', 'error');
    const token = sessionStorage.talentKey, photo = form.elements.photo.files?.[0];
    busy = true;
    const button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = '올리는 중…'; }
    try {
      const upload = new FormData(); upload.set('title', title); upload.set('body', body);
      const prepared = await prepareShopPhoto(photo);
      if (prepared) upload.set('photo', prepared, 'shop-photo.jpg');
      const response = await fetch('/shop/posts', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: upload });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || '글을 올리지 못했어요.');
      if (sessionStorage.talentKey !== token) return;
      form.reset(); previewShopPhoto(form.elements.photo);
      await refreshShopPosts();
      note('상점에 글을 올렸어요.', 'ok');
    } catch (error) { note(error.message || '상점 글을 올리지 못했어요.', 'error'); }
    finally { busy = false; if (button?.isConnected) { button.disabled = false; button.textContent = '상점에 글 올리기'; } }
  }

  async function deleteShopPost(id) {
    const ok = await confirmModal({ title: '상점 글 삭제', subtitle: '이 글과 첨부 사진을 삭제할까요?', confirmLabel: '삭제', confirmClass: 'btn-berry' });
    if (!ok || busy) return;
    busy = true;
    try {
      const response = await fetch('/shop/posts/' + encodeURIComponent(id), { method: 'DELETE', headers: { Authorization: 'Bearer ' + sessionStorage.talentKey } });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || '글을 삭제하지 못했어요.');
      if (shopImageUrls.has(id)) { URL.revokeObjectURL(shopImageUrls.get(id)); shopImageUrls.delete(id); }
      await refreshShopPosts(); note('상점 글을 삭제했어요.', 'ok');
    } catch (error) { note(error.message || '글을 삭제하지 못했어요.', 'error'); }
    finally { busy = false; }
  }
`;
