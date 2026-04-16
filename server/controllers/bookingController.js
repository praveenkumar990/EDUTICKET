const { validationResult } = require('express-validator');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

/**
 * @desc    Create a new booking (status: Pending, awaiting payment)
 * @route   POST /api/book
 * @access  Protected (student)
 */
const createBooking = async (req, res, next) => {
  try {
    // Step 1 — Input Validation (express-validator results)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({
          field: e.path,
          message: e.msg,
        })),
      });
    }

    const { eventId, ticketsBooked } = req.body;
    const user = req.user;

    // Step 2 — Availability Check
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    if (ticketsBooked > event.availableTickets) {
      return res.status(400).json({
        success: false,
        message: 'Not enough tickets available',
      });
    }

    // Step 3 — Atomic Ticket Deduction (race-condition safe)
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableTickets: { $gte: ticketsBooked },
      },
      {
        $inc: { availableTickets: -ticketsBooked },
      },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(409).json({
        success: false,
        message: 'Tickets just sold out. Please refresh.',
      });
    }

    // Step 4 — Save Booking with Pending status
    const totalAmount = ticketsBooked * event.ticketPrice;

    const booking = await Booking.create({
      name: user.name,
      email: user.email,
      department: user.department || 'N/A',
      ticketsBooked,
      totalAmount,
      eventId,
      userId: user._id,
      paymentStatus: 'Pending',
    });

    // Step 5 — Success Response
    return res.status(201).json({
      success: true,
      message: 'Booking created! Please complete payment.',
      data: {
        bookingId: booking._id,
        name: booking.name,
        email: booking.email,
        department: booking.department,
        ticketsBooked: booking.ticketsBooked,
        totalAmount: booking.totalAmount,
        paymentStatus: booking.paymentStatus,
        event: {
          eventName: updatedEvent.eventName,
          venue: updatedEvent.venue,
          dateTime: updatedEvent.dateTime,
          ticketPrice: updatedEvent.ticketPrice,
        },
        remainingTickets: updatedEvent.availableTickets,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process fake payment for a pending booking
 * @route   POST /api/book/:id/pay
 * @access  Protected (student)
 */
const processPayment = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Ensure the booking belongs to the current user
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only pay for your own bookings.',
      });
    }

    // Check if already paid
    if (booking.paymentStatus === 'Success') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been paid.',
      });
    }

    // Simulate payment: 80% success, 20% failure
    const isSuccess = Math.random() < 0.8;
    const paymentId = `PAY_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const transactionDate = new Date();

    if (isSuccess) {
      // Update booking with success
      booking.paymentStatus = 'Success';
      booking.paymentId = paymentId;
      await booking.save();

      return res.status(200).json({
        success: true,
        message: 'Payment successful!',
        data: {
          bookingId: booking._id,
          paymentId,
          paymentStatus: 'Success',
          transactionDate,
          totalAmount: booking.totalAmount,
        },
      });
    } else {
      // Payment failed — reverse ticket deduction
      await Event.findByIdAndUpdate(booking.eventId, {
        $inc: { availableTickets: booking.ticketsBooked },
      });

      // Update booking with failure
      booking.paymentStatus = 'Failed';
      booking.paymentId = paymentId;
      await booking.save();

      return res.status(200).json({
        success: true,
        message: 'Payment failed. Tickets have been released.',
        data: {
          bookingId: booking._id,
          paymentId,
          paymentStatus: 'Failed',
          transactionDate,
          totalAmount: booking.totalAmount,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's bookings
 * @route   GET /api/book/my
 * @access  Protected
 */
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('eventId', 'eventName department venue dateTime ticketPrice')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings (Admin)
 * @route   GET /api/book/all
 * @access  Admin
 */
const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('eventId', 'eventName department venue dateTime ticketPrice')
      .populate('userId', 'name email department')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, processPayment, getMyBookings, getAllBookings };
