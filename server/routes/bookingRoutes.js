const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { createBooking, processPayment, getMyBookings, getAllBookings } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

// Validation rules for booking
const bookingValidation = [
  body('eventId')
    .trim()
    .notEmpty()
    .withMessage('Event ID is required')
    .isMongoId()
    .withMessage('Invalid Event ID format'),
  body('ticketsBooked')
    .notEmpty()
    .withMessage('Number of tickets is required')
    .isInt({ min: 1 })
    .withMessage('At least 1 ticket must be booked'),
];

// POST /api/book — Create a new booking (protected)
router.post('/', protect, bookingValidation, createBooking);

// POST /api/book/:id/pay — Process payment for a booking (protected)
router.post('/:id/pay', protect, processPayment);

// GET /api/book/my — Get current user's bookings (protected)
router.get('/my', protect, getMyBookings);

// GET /api/book/all — Get all bookings (admin only)
router.get('/all', protect, authorize('admin'), getAllBookings);

module.exports = router;
