import { Router } from 'express';
import { AREAS } from '../constants.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    service: 'Safisha',
    county: 'Garissa',
    areas: AREAS,
  });
});

export default router;
