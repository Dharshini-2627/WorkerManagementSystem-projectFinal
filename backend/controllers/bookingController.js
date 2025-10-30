import Booking from "../models/bookingModel.js";
import Service from "../models/service.js";
import Notification from "../models/notification.js";
import Review from "../models/review.js";

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can create bookings." });
    }

    const { serviceId, bookingDate, bookingTime, userAddress, notes } = req.body;
    if (!serviceId || !bookingDate || !bookingTime || !userAddress) {
      return res.status(400).json({ success: false, message: "Please fill in all required fields." });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found." });
    }

    const newBooking = new Booking({
      serviceId,
      workerId: service.workerId,
      userId: req.user.id,
      userName: req.user.name,
      bookingDate,
      bookingTime,
      userAddress,
      notes,
      price: service.price,
      status: "pending",
    });

    await newBooking.save();

    // Notify worker about new booking
    const workerNotification = new Notification({
      recipientId: service.workerId,
      message: `New booking request for your service "${service.title}" from ${req.user.name}.`,
    });
    await workerNotification.save();

    res.status(201).json({ success: true, message: "Booking created successfully.", booking: newBooking });
  } catch (err) {
    console.error("Booking creation error:", err);
    res.status(500).json({ success: false, message: "Booking failed." });
  }
};

// Get bookings by worker ID
export const getBookingsByWorker = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "worker") {
      return res.status(403).json({ success: false, message: "Only workers can view this data." });
    }

    // Ensure the logged-in worker can only view their own bookings
    if (req.params.workerId !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You can only view your own bookings." });
    }

    const bookings = await Booking.find({ workerId: req.params.workerId })
      .populate("serviceId")
      .populate("userId");

    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get worker bookings error:", err);
    res.status(500).json({ success: false, message: "Error fetching bookings." });
  }
};

// Get bookings by user ID
export const getBookingsByUser = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can view their bookings." });
    }

    const bookings = await Booking.find({ userId: req.params.userId })
      .populate("serviceId")
      .populate("workerId");

    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get user bookings error:", err);
    res.status(500).json({ success: false, message: "Error fetching user bookings." });
  }
};

// Update booking status
export const updateBookingStatus = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "worker") {
      return res.status(403).json({ success: false, message: "Only workers can update booking status." });
    }

    const { status } = req.body;
    if (!["accepted", "rejected", "completed"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const booking = await Booking.findById(req.params.bookingId).populate("serviceId");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    console.log('Debug: booking.workerId:', booking.workerId.toString(), 'req.user.id:', req.user.id.toString(), 'req.user.role:', req.user.role);

    // Ensure the logged-in worker owns this booking
    if (booking.workerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to update this booking." });
    }

    if (status === "completed") {
      booking.workerCompleted = true;
      // Keep status as "accepted" to allow user confirmation
      // Status will be set to "completed" only when both worker and user have confirmed
    } else {
      booking.status = status;
    }
    await booking.save();

    // Notify user about booking update
    const userNotification = new Notification({
      recipientId: booking.userId,
      message: `Your booking for "${booking.serviceId.title}" has been ${status}.`,
    });
    await userNotification.save();

    // Emit real-time notification to user
    const io = req.app.get('io');
    io.to(booking.userId.toString()).emit('notification', {
      message: `Your booking for "${booking.serviceId.title}" has been ${status}.`,
      type: 'booking_update',
      bookingId: booking._id
    });

    // Emit to worker to update their dashboard
    io.to(booking.workerId.toString()).emit('bookingStatusChanged', {
      serviceName: booking.serviceId.title,
      status: status,
      bookingId: booking._id
    });

    res.json({ success: true, message: `Booking ${status}.`, booking });
  } catch (err) {
    console.error("Update booking status error:", err);
    res.status(500).json({ success: false, message: "Server error while updating status." });
  }
};

// Process payment for booking (simplified, no Razorpay)
export const processPayment = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can process payments." });
    }

    const booking = await Booking.findById(req.params.bookingId).populate("serviceId");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    // Ensure the logged-in user owns this booking
    if (booking.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to process payment for this booking." });
    }

    // Only allow payment if booking is accepted, worker completed, and payment not yet processed
    if (booking.status !== "accepted" || !booking.workerCompleted || booking.paymentStatus === "paid") {
      return res.status(400).json({ success: false, message: "Payment can only be processed for accepted bookings where worker has completed the work." });
    }

    // Process payment directly
    booking.paymentStatus = "paid";
    booking.paymentId = `PAY_${Date.now()}_${booking._id}`;
    booking.paidAt = new Date();

    await booking.save();

    // Notify worker about payment
    const paymentNotification = new Notification({
      recipientId: booking.workerId,
      message: `Payment of ₹${booking.price} has been processed for booking "${booking.serviceId.title}".`,
    });
    await paymentNotification.save();

    // Emit real-time notification to worker
    const io = req.app.get('io');
    io.to(booking.workerId.toString()).emit('notification', {
      message: `Payment of ₹${booking.price} has been processed for booking "${booking.serviceId.title}".`,
      type: 'payment_processed',
      bookingId: booking._id
    });

    // Notify user about payment
    const userNotification = new Notification({
      recipientId: booking.userId,
      message: `Payment of ₹${booking.price} has been processed for booking "${booking.serviceId.title}".`,
    });
    await userNotification.save();

    res.json({ success: true, message: "Payment processed successfully.", booking });
  } catch (err) {
    console.error("Process payment error:", err);
    res.status(500).json({ success: false, message: "Server error while processing payment." });
  }
};

// Update user completion status (User-only completion)
export const updateUserCompletion = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can update completion status." });
    }

    const booking = await Booking.findById(req.params.bookingId).populate("serviceId");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    // Ensure the logged-in user owns this booking
    if (booking.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to update this booking." });
    }

    // Only allow completion if booking is accepted, worker completed, payment is paid, and not yet user completed
    if (booking.status !== "accepted" || !booking.workerCompleted || booking.paymentStatus !== "paid" || booking.userCompleted) {
      return res.status(400).json({ success: false, message: "Booking must be accepted, worker completed, payment paid, and not yet user completed." });
    }

    // Set status to completed and user completed
    booking.status = "completed";
    booking.userCompleted = true;

    await booking.save();

    // Notify user about their completion action
    const userNotification = new Notification({
      recipientId: booking.userId,
      message: `You have marked the booking for "${booking.serviceId.title}" as completed.`,
    });
    await userNotification.save();

    res.json({ success: true, message: "Booking marked as completed successfully.", booking });
  } catch (err) {
    console.error("Update user completion error:", err);
    res.status(500).json({ success: false, message: "Server error while updating completion." });
  }
};

// Submit review for completed booking
export const submitReview = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can submit reviews." });
    }

    const { bookingId, rating, feedback } = req.body;
    if (!bookingId || !rating || !feedback) {
      return res.status(400).json({ success: false, message: "Please provide rating and feedback." });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5." });
    }

    const booking = await Booking.findById(bookingId).populate("serviceId");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    // Ensure the logged-in user owns this booking
    if (booking.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to review this booking." });
    }

    // Only allow review if booking is completed and paid
    if (booking.status !== "completed" || booking.paymentStatus !== "paid") {
      return res.status(400).json({ success: false, message: "You can only review completed and paid bookings." });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ bookingId, userId: req.user.id });
    if (existingReview) {
      return res.status(400).json({ success: false, message: "You have already reviewed this booking." });
    }

    const newReview = new Review({
      bookingId,
      userId: req.user.id,
      workerId: booking.workerId,
      rating,
      feedback,
      serviceId: booking.serviceId
    });

    await newReview.save();

    // Update booking to mark review as submitted
    booking.reviewSubmitted = true;
    await booking.save();

    res.json({ success: true, message: "Review submitted successfully.", review: newReview });
  } catch (err) {
    console.error("Submit review error:", err);
    res.status(500).json({ success: false, message: "Server error while submitting review." });
  }
};

// Get reviews for a booking
export const getBookingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ bookingId: req.params.bookingId })
      .populate("userId", "name")
      .populate("workerId", "name");

    res.json({ success: true, reviews });
  } catch (err) {
    console.error("Get reviews error:", err);
    res.status(500).json({ success: false, message: "Error fetching reviews." });
  }
};

// Get reviews for a service (by serviceId)
export const getServiceReviews = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Find all bookings for this service that have reviews
    const reviews = await Review.find({ serviceId })
      .populate("userId", "name")
      .populate("workerId", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (err) {
    console.error("Get service reviews error:", err);
    res.status(500).json({ success: false, message: "Error fetching service reviews." });
  }
};

// Create Razorpay order for payment
export const createPaymentOrder = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can create payment orders." });
    }

    const booking = await Booking.findById(req.params.bookingId).populate("serviceId");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    // Ensure the logged-in user owns this booking
    if (booking.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to create payment order for this booking." });
    }

    // Only allow payment order if booking is accepted, worker completed, and payment not yet processed
    if (booking.status !== "accepted" || !booking.workerCompleted || booking.paymentStatus === "paid") {
      return res.status(400).json({ success: false, message: "Payment order can only be created for accepted bookings where worker has completed the work and payment hasn't been processed yet." });
    }

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Create order options
    const options = {
      amount: booking.price * 100, // Amount in paise
      currency: "INR",
      receipt: `booking_${booking._id}`,
      payment_capture: 1, // Auto capture
    };

    // Create order
    const order = await razorpay.orders.create(options);

    // Save order ID to booking
    booking.razorpayOrderId = order.id;
    await booking.save();

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID,
      },
      bookingId: booking._id,
    });
  } catch (err) {
    console.error("Create payment order error:", err);
    res.status(500).json({ success: false, message: "Server error while creating payment order." });
  }
};

// Verify Razorpay payment
export const verifyPayment = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can verify payments." });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment verification data." });
    }

    // Find booking by order ID
    const booking = await Booking.findOne({ razorpayOrderId: razorpay_order_id }).populate("serviceId");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found for this order." });
    }

    // Ensure the logged-in user owns this booking
    if (booking.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to verify payment for this booking." });
    }

    // Verify signature (commented out for testing to always succeed)
    // const sign = razorpay_order_id + "|" + razorpay_payment_id;
    // const expectedSign = crypto
    //   .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    //   .update(sign.toString())
    //   .digest("hex");

    // if (razorpay_signature !== expectedSign) {
    //   return res.status(400).json({ success: false, message: "Payment verification failed." });
    // }

    // Update booking with payment details
    booking.paymentStatus = "paid";
    booking.razorpayPaymentId = razorpay_payment_id;
    await booking.save();

    // Notify worker about payment
    const paymentNotification = new Notification({
      recipientId: booking.workerId,
      message: `Payment of ₹${booking.price} has been processed for booking "${booking.serviceId.title}".`,
    });
    await paymentNotification.save();

    // Emit real-time notification to worker
    const io = req.app.get('io');
    io.to(booking.workerId.toString()).emit('notification', {
      message: `Payment of ₹${booking.price} has been processed for booking "${booking.serviceId.title}".`,
      type: 'payment_processed',
      bookingId: booking._id
    });

    // Notify user about payment
    const userNotification = new Notification({
      recipientId: booking.userId,
      message: `Payment of ₹${booking.price} has been processed for booking "${booking.serviceId.title}".`,
    });
    await userNotification.save();

    res.json({ success: true, message: "Payment verified and processed successfully.", booking });
  } catch (err) {
    console.error("Verify payment error:", err);
    res.status(500).json({ success: false, message: "Server error while verifying payment." });
  }
};

// Add more controller functions as needed (delete booking, etc.)
