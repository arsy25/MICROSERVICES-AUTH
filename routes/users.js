const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/user.controller');
const auth = require('../middleware/auth');

// Public: register & login
router.post('/register', userCtrl.register);
router.post('/login', userCtrl.login);

// Protected CRUD
router.use(auth);
router.get('/', userCtrl.getAllUsers);
router.get('/profile', userCtrl.getProfile);
router.put('/profile', userCtrl.updateProfile);
router.delete('/:id', userCtrl.deleteUser);

module.exports = router;
