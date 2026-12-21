import { Router } from 'express';
import {
  addItem,
  getItem,
  listItems,
  removeItem,
  resolveItem,
} from '../controllers/itemController.js';

const router = Router();

router.get('/', listItems);
router.get('/:id', getItem);
router.post('/', addItem);
router.patch('/:id/resolve', resolveItem);
router.delete('/:id', removeItem);

export default router;
