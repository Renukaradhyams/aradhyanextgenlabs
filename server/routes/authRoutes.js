const express = require('express');
const { login } = require('../controllers/authController');

const router = express.Router();

router.post('/login', login);
// Legacy compatibility
router.post('/admin/login', login);

module.exports = router;
