const User = require('../models/User');
const Booking = require('../models/Booking');
const Event = require('../models/Event');

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStudents, totalEvents, totalBookings, revenueResult] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        Event.countDocuments(),
        Booking.countDocuments(),
        Booking.aggregate([
          { $match: { paymentStatus: 'Success' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
      ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Get recent 10 bookings
    const recentBookings = await Booking.find()
      .populate('eventId', 'eventName department')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalEvents,
        totalBookings,
        totalRevenue,
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
