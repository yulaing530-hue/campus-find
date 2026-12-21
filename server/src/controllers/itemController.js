import {
  ALLOWED_TYPES,
  createItem,
  deleteItemById,
  findAllItems,
  findItemById,
  markItemResolved,
} from '../models/itemModel.js';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
}

export function validateItemPayload(body) {
  const input = body ?? {};
  const errors = [];

  const itemName =
    typeof input.itemName === 'string' ? input.itemName.trim() : '';
  if (!itemName) {
    errors.push('物品名稱為必填欄位。');
  } else if (itemName.length > 60) {
    errors.push('物品名稱長度不可超過 60 個字元。');
  }

  const type = typeof input.type === 'string' ? input.type.trim() : '';
  if (!ALLOWED_TYPES.includes(type)) {
    errors.push(`類別必須是「${ALLOWED_TYPES.join('」或「')}」。`);
  }

  const location =
    typeof input.location === 'string' ? input.location.trim() : '';
  if (!location) {
    errors.push('拾獲或遺失地點為必填欄位。');
  } else if (location.length > 50) {
    errors.push('地點長度不可超過 50 個字元。');
  }

  const dateFound =
    typeof input.dateFound === 'string' ? input.dateFound.trim() : '';
  if (!dateFound) {
    errors.push('日期為必填欄位。');
  } else if (!isValidDateString(dateFound)) {
    errors.push('日期格式必須為有效的 YYYY-MM-DD。');
  } else if (dateFound > getTodayDateString()) {
    errors.push('日期不可晚於今天。');
  }

  const contact = typeof input.contact === 'string' ? input.contact.trim() : '';
  if (!contact) {
    errors.push('聯絡方式為必填欄位。');
  } else if (contact.length < 3 || contact.length > 60) {
    errors.push('聯絡方式長度須介於 3 到 60 個字元之間。');
  }

  return {
    errors,
    data: { itemName, type, location, dateFound, contact },
  };
}

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export function listItems(req, res) {
  const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  const items = findAllItems({ type, q });
  res.status(200).json({ items });
}

export function getItem(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: '無效的編號格式' });
  }

  const item = findItemById(id);
  if (!item) {
    return res.status(404).json({ error: '找不到指定的失物資訊' });
  }

  return res.status(200).json({ item });
}

export function addItem(req, res) {
  const { errors, data } = validateItemPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      error: '欄位驗證失敗',
      details: errors,
    });
  }

  const item = createItem(data);
  return res.status(201).json({
    message: '發布成功',
    item,
  });
}

export function resolveItem(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: '無效的編號格式' });
  }

  const item = markItemResolved(id);
  if (!item) {
    return res.status(404).json({ error: '找不到指定的失物資訊' });
  }

  return res.status(200).json({
    message: '已更新為已領回',
    item,
  });
}

export function removeItem(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: '無效的編號格式' });
  }

  const deleted = deleteItemById(id);
  if (!deleted) {
    return res.status(404).json({ error: '找不到指定的失物資訊' });
  }

  return res.status(200).json({ message: '已刪除該筆資訊' });
}
