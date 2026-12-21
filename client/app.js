const form = document.querySelector('#item-form');
const errorBox = document.querySelector('#form-error');
const successBox = document.querySelector('#form-success');
const itemList = document.querySelector('#item-list');
const itemCount = document.querySelector('#item-count');
const filterType = document.querySelector('#filter-type');
const filterQ = document.querySelector('#filter-q');
const dateInput = document.querySelector('#dateFound');

function setDefaultDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  dateInput.value = `${year}-${month}-${day}`;
}

function showErrors(messages) {
  successBox.classList.add('hidden');
  errorBox.textContent = '';

  const title = document.createElement('strong');
  title.textContent = '請修正以下欄位：';
  errorBox.appendChild(title);

  const list = document.createElement('ul');
  for (const msg of messages) {
    const li = document.createElement('li');
    li.textContent = msg;
    list.appendChild(li);
  }
  errorBox.appendChild(list);
  errorBox.classList.remove('hidden');
}

function showSuccess(message) {
  errorBox.classList.add('hidden');
  successBox.textContent = message;
  successBox.classList.remove('hidden');
}

async function handleResolve(id) {
  try {
    const res = await fetch(`/api/items/${id}/resolve`, {
      method: 'PATCH',
    });
    const data = await res.json();
    if (!res.ok) {
      showErrors([data.error || '更新狀態失敗。']);
      return;
    }
    showSuccess(`已將「${data.item.itemName}」標記為已領回。`);
    await loadItems();
  } catch {
    showErrors(['無法連線到伺服器，請確認後端是否正在執行。']);
  }
}

function renderItems(items) {
  itemList.textContent = '';
  itemCount.textContent = `共 ${items.length} 筆`;

  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = '目前沒有符合條件的失物或招領資訊。';
    itemList.appendChild(empty);
    return;
  }

  for (const item of items) {
    const isResolved = item.status === '已領回';

    const card = document.createElement('article');
    card.className = isResolved ? 'item-card is-resolved' : 'item-card';

    const top = document.createElement('div');
    top.className = 'item-card-top';

    const title = document.createElement('h3');
    title.className = 'item-title';
    title.textContent = item.itemName;

    const badges = document.createElement('div');
    badges.className = 'badges';

    const typeTag = document.createElement('span');
    typeTag.className =
      item.type === '拾獲招領' ? 'tag tag-found' : 'tag tag-lost';
    typeTag.textContent = item.type;

    const statusTag = document.createElement('span');
    statusTag.className = isResolved ? 'tag tag-done' : 'tag tag-open';
    statusTag.textContent = item.status;

    badges.append(typeTag, statusTag);
    top.append(title, badges);

    const details = document.createElement('div');
    details.className = 'item-details';

    const locationLine = document.createElement('span');
    locationLine.textContent = `地點：${item.location}`;

    const dateLine = document.createElement('span');
    dateLine.textContent = `日期：${item.dateFound}`;

    const contactLine = document.createElement('span');
    contactLine.textContent = `聯絡：${item.contact}`;

    details.append(locationLine, dateLine, contactLine);

    const footer = document.createElement('div');
    footer.className = 'item-footer';

    const idText = document.createElement('span');
    idText.textContent = `編號 #${item.id}`;
    footer.appendChild(idText);

    if (!isResolved) {
      const resolveBtn = document.createElement('button');
      resolveBtn.type = 'button';
      resolveBtn.className = 'btn-resolve';
      resolveBtn.textContent = '標記已領回';
      resolveBtn.addEventListener('click', () => handleResolve(item.id));
      footer.appendChild(resolveBtn);
    }

    card.append(top, details, footer);
    itemList.appendChild(card);
  }
}

async function loadItems() {
  const params = new URLSearchParams();
  if (filterType.value) {
    params.set('type', filterType.value);
  }
  const keyword = filterQ.value.trim();
  if (keyword) {
    params.set('q', keyword);
  }

  const queryString = params.toString();
  const url = queryString ? `/api/items?${queryString}` : '/api/items';

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('讀取列表失敗');
    }
    const data = await res.json();
    renderItems(data.items ?? []);
  } catch {
    itemList.textContent = '';
    const err = document.createElement('p');
    err.className = 'empty-state';
    err.textContent = '無法載入失物列表，請確認後端伺服器是否已啟動。';
    itemList.appendChild(err);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    itemName: form.itemName.value,
    type: form.type.value,
    location: form.location.value,
    dateFound: form.dateFound.value,
    contact: form.contact.value,
  };

  try {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      const details = Array.isArray(data.details)
        ? data.details
        : [data.error || '發布失敗，請稍後再試。'];
      showErrors(details);
      return;
    }

    showSuccess(`發布成功：「${data.item.itemName}」已加入列表。`);
    form.reset();
    setDefaultDate();
    await loadItems();
  } catch {
    showErrors(['無法連線到伺服器，請確認後端是否正在執行。']);
  }
});

filterType.addEventListener('change', loadItems);
filterQ.addEventListener('input', loadItems);

setDefaultDate();
loadItems();
