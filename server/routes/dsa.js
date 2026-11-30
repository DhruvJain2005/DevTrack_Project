const express = require('express');
const router = express.Router();
const { getDSAProblems, createDSAProblem, updateDSAProblem, deleteDSAProblem } = require('../controllers/dsaController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getDSAProblems).post(createDSAProblem);
router.route('/:id').put(updateDSAProblem).delete(deleteDSAProblem);

module.exports = router;
