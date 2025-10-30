import express from "express";
import { createBooking, getBookingsByWorker, getBookingsByUser, updateBookingStatus, processPayment, updateUserCompletion, submitReview, getBookingReviews, getServiceReviews, createPaymentOrder, verifyPayment } from "../controllers/bookingController.js";
import Booking from "../models/bookingModel.js";
import auth from "../middleware/auth.js";

const router = express.Router();

/**
 * @route   POST /api/bookings
 * @desc    Create a new booking by user
 * @access  Private (User only)
 */
router.post("/", auth, createBooking);

/**
 * @route   PUT /api/bookings/:bookingId/status
 * @desc    Update booking status (worker accepts/rejects/completes)
 * @access  Private (Worker only)
 */
router.put("/:bookingId/status", auth, updateBookingStatus);

/**
 * @route   GET /api/bookings/worker/:workerId
 * @desc    Get all bookings for a specific worker
 * @access  Private (Worker)
 */
router.get("/worker/:workerId", auth, getBookingsByWorker);

/**
 * @route   GET /api/bookings/user/:userId
 * @desc    Get all bookings made by a user
 * @access  Private (User)
 */
router.get("/user/:userId", auth, getBookingsByUser);

/**
 * @route   PUT /api/bookings/:bookingId/pay
 * @desc    Process payment for booking
 * @access  Private (User only)
 */
router.put("/:bookingId/pay", auth, processPayment);

/**
 * @route   PUT /api/bookings/:bookingId/complete
 * @desc    Update user completion status for booking
 * @access  Private (User only)
 */
router.put("/:bookingId/complete", auth, updateUserCompletion);

/**
 * @route   POST /api/bookings/review
 * @desc    Submit a review for a completed booking
 * @access  Private (User only)
 */
router.post("/review", auth, submitReview);

/**
 * @route   GET /api/bookings/:bookingId/reviews
 * @desc    Get all reviews for a booking
 * @access  Public
 */
router.get("/:bookingId/reviews", getBookingReviews);

/**
 * @route   GET /api/bookings/service/:serviceId/reviews
 * @desc    Get all reviews for a service
 * @access  Public
 */
router.get("/service/:serviceId/reviews", getServiceReviews);

/**
 * @route   POST /api/bookings/:bookingId/create-order
 * @desc    Create Razorpay payment order for booking
 * @access  Private (User only)
 */
router.post("/:bookingId/create-order", auth, createPaymentOrder);

/**
 * @route   POST /api/bookings/verify-payment
 * @desc    Verify Razorpay payment
 * @access  Private (User only)
 */
router.post("/verify-payment", auth, verifyPayment);

export default router;
