const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getAllEvents, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

// Event validation rules
const eventValidation = [
  body('eventName').trim().notEmpty().withMessage('Event name is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('dateTime').notEmpty().withMessage('Date and time is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('ticketPrice')
    .notEmpty()
    .withMessage('Ticket price is required')
    .isFloat({ min: 0 })
    .withMessage('Ticket price must be 0 or more'),
  body('availableTickets')
    .notEmpty()
    .withMessage('Available tickets is required')
    .isInt({ min: 0 })
    .withMessage('Available tickets must be 0 or more'),
];

// GET /api/event — Public
router.get('/', getAllEvents);

// POST /api/event — Admin only
router.post('/', protect, authorize('admin'), eventValidation, createEvent);

// PUT /api/event/:id — Admin only
router.put('/:id', protect, authorize('admin'), updateEvent);

// DELETE /api/event/:id — Admin only
router.delete('/:id', protect, authorize('admin'), deleteEvent);

module.exports = router;
