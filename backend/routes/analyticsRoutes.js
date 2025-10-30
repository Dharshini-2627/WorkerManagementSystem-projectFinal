import express from "express";
import User from "../models/user.js";
import Worker from "../models/worker.js";
import Booking from "../models/bookingModel.js";
import Review from "../models/review.js";

const router = express.Router();

// Get platform analytics data
router.get("/", async (req, res) => {
  try {
    // Get total users
    const totalUsers = await User.countDocuments();

    // Get total workers
    const totalWorkers = await Worker.countDocuments();

    // Get active workers (status = "in")
    const activeWorkers = await Worker.countDocuments({ status: "in" });

    // Get total bookings
    const totalBookings = await Booking.countDocuments();

    // Get completed bookings
    const completedBookings = await Booking.countDocuments({ status: "completed" });

    // Get pending bookings
    const pendingBookings = await Booking.countDocuments({ status: "pending" });

    // Get accepted bookings
    const acceptedBookings = await Booking.countDocuments({ status: "accepted" });

    // Get rejected bookings
    const rejectedBookings = await Booking.countDocuments({ status: "rejected" });

    // Get recent bookings (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentBookings = await Booking.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Get total revenue from completed bookings
    const revenueResult = await Booking.aggregate([
      { $match: { status: "completed", paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$price" } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Get monthly revenue for the last 12 months
    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          status: "completed",
          paymentStatus: "paid",
          createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          revenue: { $sum: "$price" },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      }
    ]);

    // Get booking status distribution for pie chart
    const bookingStatusData = [
      { name: "Completed", value: completedBookings, color: "#10B981" },
      { name: "Pending", value: pendingBookings, color: "#F59E0B" },
      { name: "Accepted", value: acceptedBookings, color: "#3B82F6" },
      { name: "Rejected", value: rejectedBookings, color: "#EF4444" }
    ];

    // Get worker status distribution
    const workerStatusData = [
      { name: "Active", value: activeWorkers, color: "#10B981" },
      { name: "Inactive", value: totalWorkers - activeWorkers, color: "#6B7280" }
    ];

    // Get top services by booking count
    const topServices = await Booking.aggregate([
      {
        $lookup: {
          from: "services",
          localField: "serviceId",
          foreignField: "_id",
          as: "service"
        }
      },
      {
        $unwind: "$service"
      },
      {
        $group: {
          _id: "$service.title",
          count: { $sum: 1 },
          revenue: { $sum: "$price" }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 5
      }
    ]);

    // Get top-rated workers based on average rating from reviews
    const topRatedWorkers = await Review.aggregate([
      {
        $group: {
          _id: "$workerId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 }
        }
      },
      {
        $sort: { averageRating: -1, totalReviews: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: "workers",
          localField: "_id",
          foreignField: "_id",
          as: "worker"
        }
      },
      {
        $unwind: "$worker"
      },
      {
        $project: {
          name: "$worker.name",
          averageRating: { $round: ["$averageRating", 1] },
          totalReviews: 1
        }
      }
    ]);

    // Get active users (users who have made bookings in the last 30 days)
    const activeUsers = await Booking.distinct("userId", {
      createdAt: { $gte: thirtyDaysAgo }
    }).then(userIds => userIds.length);

    // Get recent activity (last 10 bookings)
    const recentActivity = await Booking.find()
      .populate("userId", "name")
      .populate("workerId", "name")
      .populate("serviceId", "title")
      .sort({ createdAt: -1 })
      .limit(10)
      .select("status paymentStatus price createdAt");

    const analytics = {
      totalUsers,
      totalWorkers,
      activeWorkers,
      activeUsers,
      totalBookings,
      completedBookings,
      pendingBookings,
      acceptedBookings,
      rejectedBookings,
      recentBookings,
      totalRevenue,
      monthlyRevenue,
      bookingStatusData,
      workerStatusData,
      topServices,
      topRatedWorkers,
      recentActivity,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      analytics
    });
  } catch (err) {
    console.error("Analytics fetch error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch analytics data"
    });
  }
});

export default router;
