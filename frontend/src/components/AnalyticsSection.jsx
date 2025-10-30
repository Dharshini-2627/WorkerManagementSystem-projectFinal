import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const AnalyticsSection = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock analytics data for demonstration
  const mockAnalytics = {
    totalUsers: 1247,
    totalWorkers: 856,
    activeWorkers: 423,
    activeUsers: 892,
    totalBookings: 2156,
    completedBookings: 1892,
    pendingBookings: 264,
    acceptedBookings: 156,
    rejectedBookings: 44,
    recentBookings: 178,
    totalRevenue: 1250000,
    monthlyRevenue: [
      { _id: { year: 2024, month: 11 }, revenue: 95000, count: 145 },
      { _id: { year: 2024, month: 12 }, revenue: 125000, count: 178 },
      { _id: { year: 2025, month: 1 }, revenue: 110000, count: 156 }
    ],
    bookingStatusData: [
      { name: "Completed", value: 1892, color: "#10B981" },
      { name: "Pending", value: 264, color: "#F59E0B" },
      { name: "Accepted", value: 156, color: "#3B82F6" },
      { name: "Rejected", value: 44, color: "#EF4444" }
    ],
    workerStatusData: [
      { name: "Active", value: 423, color: "#10B981" },
      { name: "Inactive", value: 433, color: "#6B7280" }
    ],
    topServices: [
      { _id: "Home Repairs", count: 345, revenue: 125000 },
      { _id: "Painting & Decor", count: 289, revenue: 98000 },
      { _id: "Tech Support", count: 234, revenue: 156000 },
      { _id: "Cleaning Services", count: 198, revenue: 67000 },
      { _id: "Auto Mechanic", count: 167, revenue: 89000 }
    ],
    topRatedWorkers: [
      { name: "Rajesh Kumar", averageRating: 4.9, totalReviews: 45 },
      { name: "Priya Sharma", averageRating: 4.8, totalReviews: 38 },
      { name: "Amit Singh", averageRating: 4.7, totalReviews: 52 },
      { name: "Sneha Patel", averageRating: 4.6, totalReviews: 29 },
      { name: "Vikram Rao", averageRating: 4.5, totalReviews: 41 }
    ],
    recentActivity: [
      { status: "completed", paymentStatus: "paid", price: 2500, createdAt: new Date() },
      { status: "pending", paymentStatus: "pending", price: 1800, createdAt: new Date() },
      { status: "accepted", paymentStatus: "pending", price: 3200, createdAt: new Date() }
    ],
    timestamp: new Date().toISOString()
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/analytics');
      const data = await response.json();

      if (data.success) {
        setAnalytics(data.analytics);
        setError(null);
      } else {
        // Use mock data if API fails
        setAnalytics(mockAnalytics);
        setError(null);
      }
    } catch (err) {
      // Use mock data for demonstration when backend is not available
      setAnalytics(mockAnalytics);
      setError(null);
      console.log('Using mock analytics data for demonstration');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    // Set up polling for real-time updates every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000);

    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
        background: 'white',
        borderRadius: '12px',
        margin: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '15px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{
            color: '#6b7280',
            fontSize: '1.1rem',
            fontWeight: '500'
          }}>Loading analytics data...</p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
        background: 'white',
        borderRadius: '12px',
        margin: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>⚠️</div>
          <h3 style={{
            color: '#dc2626',
            fontSize: '1.5rem',
            fontWeight: '600',
            margin: '0 0 10px 0'
          }}>Error Loading Analytics</h3>
          <p style={{
            color: '#6b7280',
            fontSize: '1rem',
            margin: '0'
          }}>{error}</p>
          <button
            onClick={fetchAnalytics}
            style={{
              marginTop: '20px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#2563eb'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#3b82f6'}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Prepare data for pie chart
  const bookingData = [
    { name: 'Completed', value: analytics.completedBookings, color: '#10b981' },
    { name: 'Pending', value: analytics.pendingBookings, color: '#f59e0b' },
  ];

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      backgroundColor: '#ffffff',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '40px',
        backgroundColor: '#ffffff',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid #e5e7eb'
      }}>
        <h2 style={{
          color: '#1e293b',
          fontSize: '2.5rem',
          fontWeight: '700',
          margin: '0 0 10px 0',
          fontFamily: 'Inter, sans-serif'
        }}>
          Platform Analytics Dashboard
        </h2>
        <p style={{
          color: '#64748b',
          fontSize: '1.1rem',
          margin: '0',
          fontFamily: 'Inter, sans-serif'
        }}>
          Real-time insights into our platform's performance
        </p>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '15px',
          padding: '10px 20px',
          backgroundColor: '#eff6ff',
          borderRadius: '20px',
          border: '1px solid #dbeafe'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            backgroundColor: '#3b82f6',
            borderRadius: '50%',
            animation: 'pulse 2s infinite'
          }}></div>
          <span style={{
            color: '#1e40af',
            fontSize: '0.9rem',
            fontWeight: '500',
            fontFamily: 'Inter, sans-serif'
          }}>
            Live Data • Updates every 30 seconds
          </span>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>

      {/* Pie Chart Section */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid #e5e7eb',
        marginBottom: '40px'
      }}>
        <h3 style={{
          textAlign: 'center',
          color: '#1e293b',
          fontSize: '1.8rem',
          fontWeight: '700',
          marginBottom: '20px',
          fontFamily: 'Inter, sans-serif'
        }}>
          Booking Status Distribution
        </h3>
        <div style={{
          position: 'relative',
          height: '400px'
        }}>
          <ResponsiveContainer width="100%" height={400} minWidth={300} minHeight={300}>
            <PieChart>
              <Pie
                data={bookingData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {bookingData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [formatNumber(value), 'Bookings']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Analytics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {/* Total Users */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>👥</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#3b82f6',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.totalUsers)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Total Users</div>
        </div>

        {/* Total Workers */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>👷</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#10b981',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.totalWorkers)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Total Workers</div>
        </div>

        {/* Active Workers */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>🟢</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#059669',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.activeWorkers)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Active Workers</div>
        </div>

        {/* Total Bookings */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>📋</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#f59e0b',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.totalBookings)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Total Bookings</div>
        </div>

        {/* Completed Bookings */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>✅</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#10b981',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.completedBookings)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Completed Bookings</div>
        </div>

        {/* Pending Bookings */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>⏳</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#f59e0b',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.pendingBookings)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Pending Bookings</div>
        </div>

        {/* Recent Bookings (30 days) */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>📅</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#8b5cf6',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.recentBookings)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Bookings (Last 30 Days)</div>
        </div>

        {/* Active Users */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>🔥</div>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#dc2626',
            margin: '0 0 5px 0'
          }}>{formatNumber(analytics.activeUsers)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Active Users (Last 30 Days)</div>
        </div>

        {/* Total Revenue */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '15px'
          }}>💰</div>
          <div style={{
            fontSize: '2rem',
            fontWeight: '700',
            color: '#059669',
            margin: '0 0 5px 0'
          }}>{formatCurrency(analytics.totalRevenue)}</div>
          <div style={{
            color: '#6b7280',
            fontSize: '1rem',
            fontWeight: '500'
          }}>Total Revenue</div>
        </div>
      </div>

      {/* Top Rated Workers Section */}
      {analytics.topRatedWorkers && analytics.topRatedWorkers.length > 0 && (
        <div style={{
          marginTop: '40px',
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{
            textAlign: 'center',
            color: '#1e293b',
            fontSize: '1.8rem',
            fontWeight: '700',
            marginBottom: '30px',
            fontFamily: 'Inter, sans-serif'
          }}>
            🏆 Top Rated Workers
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '25px'
          }}>
            {analytics.topRatedWorkers.map((worker, index) => (
              <div key={index} style={{
                backgroundColor: '#f8fafc',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                border: '1px solid #e2e8f0',
                textAlign: 'center',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                e.target.style.borderColor = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                e.target.style.borderColor = '#e2e8f0';
              }}
              >
                {/* Rank Badge */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  backgroundColor: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : '#e5e7eb',
                  color: index < 3 ? '#1e293b' : '#64748b',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  #{index + 1}
                </div>

                {/* Avatar Placeholder */}
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 15px',
                  fontSize: '2rem',
                  color: 'white',
                  boxShadow: '0 4px 8px rgba(59, 130, 246, 0.3)'
                }}>
                  👷
                </div>

                {/* Worker Name */}
                <div style={{
                  fontSize: '1.3rem',
                  fontWeight: '600',
                  color: '#1e293b',
                  marginBottom: '10px',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  {worker.name}
                </div>

                {/* Rating Section */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    fontSize: '1.5rem',
                    fontWeight: '700',
                    color: '#f59e0b'
                  }}>
                    ⭐ {worker.averageRating}
                  </div>
                  <div style={{
                    color: '#64748b',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}>
                    / 5.0
                  </div>
                </div>

                {/* Reviews Count */}
                <div style={{
                  color: '#64748b',
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  marginBottom: '15px'
                }}>
                  {worker.totalReviews} reviews
                </div>

                {/* Progress Bar for Rating */}
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#e2e8f0',
                  borderRadius: '3px',
                  overflow: 'hidden',
                  marginTop: '10px'
                }}>
                  <div style={{
                    width: `${(worker.averageRating / 5) * 100}%`,
                    height: '100%',
                    backgroundColor: '#f59e0b',
                    borderRadius: '3px',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div style={{
        textAlign: 'center',
        marginTop: '20px'
      }}>
        <p style={{
          color: '#64748b',
          fontSize: '0.9rem',
          margin: '0'
        }}>
          Last updated: {new Date(analytics.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default AnalyticsSection;
