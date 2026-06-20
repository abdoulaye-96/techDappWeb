const router = require('express').Router();
const api = require('../config/api');

router.post('/login', async (req, res) => {
  try {
    const { data } = await api.post('/auth/login', req.body);
    res.json(data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json(err.response?.data || { error: 'Erreur de connexion' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { data } = await api.post(`/auth/register?role=${req.query.role || 'ETUDIANT'}`, req.body);
    res.json(data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json(err.response?.data || { error: 'Erreur inscription' });
  }
});

module.exports = router;
