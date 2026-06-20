/**
 * Route proxy générique — transfère toutes les requêtes vers Spring Boot
 * en relayant le token JWT.
 */
const router = require('express').Router();
const api = require('../config/api');
const verifyToken = require('../middleware/auth');
const upload = require('../middleware/upload');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const relay = (springPath) => async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const method = req.method.toLowerCase();
    const opts = { authHeader, params: req.query };

    const { data, status } = await api[method](springPath, req.body || {}, opts);
    res.status(status).json(data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json(err.response?.data || { error: 'Erreur serveur' });
  }
};

// Helper pour construire une réponse proxy complète
async function proxyRequest(req, res, springUrl) {
  try {
    const authHeader = req.headers['authorization'];
    const method = req.method.toLowerCase();
    const config = { authHeader, params: req.query };

    let response;
    if (['post', 'put', 'patch'].includes(method)) {
      response = await api[method](springUrl, req.body, config);
    } else {
      response = await api[method](springUrl, config);
    }
    res.status(response.status).json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json(err.response?.data || { error: 'Erreur serveur' });
  }
}

// ---------- ETUDIANTS ----------
router.use(verifyToken);

router.get('/etudiants', (req, res) => proxyRequest(req, res, '/etudiants'));
router.get('/etudiants/stats', (req, res) => proxyRequest(req, res, '/etudiants/stats'));
router.get('/etudiants/:ine', (req, res) => proxyRequest(req, res, `/etudiants/${req.params.ine}`));
router.post('/etudiants', (req, res) => proxyRequest(req, res, '/etudiants'));
router.put('/etudiants/:ine', (req, res) => proxyRequest(req, res, `/etudiants/${req.params.ine}`));
router.delete('/etudiants/:ine', (req, res) => proxyRequest(req, res, `/etudiants/${req.params.ine}`));
router.get('/etudiants/:ine/diplomes', (req, res) => proxyRequest(req, res, `/etudiants/${req.params.ine}/diplomes`));
router.post('/etudiants/:ine/diplomes', (req, res) => proxyRequest(req, res, `/etudiants/${req.params.ine}/diplomes`));
router.get('/etudiants/:ine/stages', (req, res) => proxyRequest(req, res, `/etudiants/${req.params.ine}/stages`));

// ---------- FORMATIONS ----------
router.get('/formations', (req, res) => proxyRequest(req, res, '/formations'));
router.get('/formations/:id', (req, res) => proxyRequest(req, res, `/formations/${req.params.id}`));
router.post('/formations', (req, res) => proxyRequest(req, res, '/formations'));
router.put('/formations/:id', (req, res) => proxyRequest(req, res, `/formations/${req.params.id}`));
router.delete('/formations/:id', (req, res) => proxyRequest(req, res, `/formations/${req.params.id}`));
router.get('/formations/:id/emplois-du-temps', (req, res) => proxyRequest(req, res, `/formations/${req.params.id}/emplois-du-temps`));
router.post('/formations/:id/emplois-du-temps', (req, res) => proxyRequest(req, res, `/formations/${req.params.id}/emplois-du-temps`));
router.get('/formations/:id/etudiants', (req, res) => proxyRequest(req, res, `/formations/${req.params.id}/etudiants`));
router.get('/formations/formateurs', (req, res) => proxyRequest(req, res, '/formations/formateurs'));
router.post('/formations/formateurs', (req, res) => proxyRequest(req, res, '/formations/formateurs'));
router.put('/formations/formateurs/:id', (req, res) => proxyRequest(req, res, `/formations/formateurs/${req.params.id}`));
router.delete('/formations/formateurs/:id', (req, res) => proxyRequest(req, res, `/formations/formateurs/${req.params.id}`));

// ---------- COMMUNICATION ----------
router.get('/communication/comptes-rendus', (req, res) => proxyRequest(req, res, '/communication/comptes-rendus'));
router.get('/communication/comptes-rendus/:id', (req, res) => proxyRequest(req, res, `/communication/comptes-rendus/${req.params.id}`));
router.post('/communication/comptes-rendus', (req, res) => proxyRequest(req, res, '/communication/comptes-rendus'));
router.put('/communication/comptes-rendus/:id', (req, res) => proxyRequest(req, res, `/communication/comptes-rendus/${req.params.id}`));
router.delete('/communication/comptes-rendus/:id', (req, res) => proxyRequest(req, res, `/communication/comptes-rendus/${req.params.id}`));
router.get('/communication/notifications', (req, res) => proxyRequest(req, res, '/communication/notifications'));
router.get('/communication/notifications/unread-count', (req, res) => proxyRequest(req, res, '/communication/notifications/unread-count'));
router.patch('/communication/notifications/:id/lu', (req, res) => proxyRequest(req, res, `/communication/notifications/${req.params.id}/lu`));

// ---------- ADMINISTRATION ----------
router.get('/administration/documents', (req, res) => proxyRequest(req, res, '/administration/documents'));
router.get('/administration/documents/:id', (req, res) => proxyRequest(req, res, `/administration/documents/${req.params.id}`));
router.post('/administration/documents', (req, res) => proxyRequest(req, res, '/administration/documents'));
router.put('/administration/documents/:id', (req, res) => proxyRequest(req, res, `/administration/documents/${req.params.id}`));
router.delete('/administration/documents/:id', (req, res) => proxyRequest(req, res, `/administration/documents/${req.params.id}`));
router.get('/administration/budgets', (req, res) => proxyRequest(req, res, '/administration/budgets'));
router.post('/administration/budgets', (req, res) => proxyRequest(req, res, '/administration/budgets'));
router.put('/administration/budgets/:id', (req, res) => proxyRequest(req, res, `/administration/budgets/${req.params.id}`));

// ---------- INSERTION ----------
router.get('/insertion', (req, res) => proxyRequest(req, res, '/insertion'));
router.post('/insertion', (req, res) => proxyRequest(req, res, '/insertion'));
router.put('/insertion/:id', (req, res) => proxyRequest(req, res, `/insertion/${req.params.id}`));
router.delete('/insertion/:id', (req, res) => proxyRequest(req, res, `/insertion/${req.params.id}`));
router.get('/insertion/stages', (req, res) => proxyRequest(req, res, '/insertion/stages'));
router.post('/insertion/stages', (req, res) => proxyRequest(req, res, '/insertion/stages'));
router.get('/insertion/partenaires', (req, res) => proxyRequest(req, res, '/insertion/partenaires'));
router.post('/insertion/partenaires', (req, res) => proxyRequest(req, res, '/insertion/partenaires'));
router.put('/insertion/partenaires/:id', (req, res) => proxyRequest(req, res, `/insertion/partenaires/${req.params.id}`));
router.delete('/insertion/partenaires/:id', (req, res) => proxyRequest(req, res, `/insertion/partenaires/${req.params.id}`));
router.get('/insertion/stats', (req, res) => proxyRequest(req, res, '/insertion/stats'));

// ---------- UPLOAD DE FICHIERS ----------
router.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu' });

  // Transférer le fichier au backend Spring ou servir localement
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl, filename: req.file.filename });
});

// Servir les fichiers uploadés localement
router.use('/uploads', require('express').static(
  path.join(__dirname, '../../uploads')
));

module.exports = router;
