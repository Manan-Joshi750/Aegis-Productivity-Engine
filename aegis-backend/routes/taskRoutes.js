const express = require('express');
const router = express.Router();
const { 
  createTask, 
  processTask, 
  getAllTasks, 
  getTaskById,
  completeTask, 
  syncEmails    
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware'); // Import middleware

// Apply the protect middleware to ALL routes below this line
router.use(protect);

// Mail Sniper (Must be above /:taskId to avoid param collision)
router.post('/sync-mail', syncEmails);

// For creating a new task
router.post('/', createTask);

// Trigger the AI Multi-Agent Router
router.post('/process/:taskId', processTask);

// Mark task completed
router.patch('/:taskId/complete', completeTask);

// READ Endpoints
router.get('/', getAllTasks);
router.get('/:taskId', getTaskById);

module.exports = router;