const express = require('express');
const readingController = require('../controllers/readingController');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const {
  readingBodySchema,
  readingQuerySchema,
} = require('../validators/readingValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', validate(readingQuerySchema, 'query'), readingController.list);
router.get('/:id', readingController.getById);
router.post('/', validate(readingBodySchema), readingController.create);
router.put('/:id', validate(readingBodySchema), readingController.update);
router.delete('/:id', readingController.remove);

module.exports = router;
