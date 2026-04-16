import React, { useState, useEffect, useCallback } from 'react';
import { getEvents, createEvent, updateEvent, deleteEvent, getAllBookings, getAdminStats } from '../api/axiosClient';
import EventFormModal from '../components/EventFormModal';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Event form modal
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await getAdminStats();
      setStats(res.data.data);
    } catch (err) {
      setToast({ message: err.message || 'Failed to load stats', type: 'error' });
    }
  }, []);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await getEvents();
      setEvents(res.data.data);
    } catch (err) {
      setToast({ message: err.message || 'Failed to load events', type: 'error' });
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await getAllBookings();
      setBookings(res.data.data);
    } catch (err) {
      setToast({ message: err.message || 'Failed to load bookings', type: 'error' });
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await Promise.all([fetchStats(), fetchEvents(), fetchBookings()]);
      setIsLoading(false);
    };
    load();
  }, [fetchStats, fetchEvents, fetchBookings]);

  const handleCreateOrUpdate = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingEvent) {
        await updateEvent(editingEvent._id, formData);
        setToast({ message: 'Event updated successfully!', type: 'success' });
      } else {
        await createEvent(formData);
        setToast({ message: 'Event created successfully!', type: 'success' });
      }
      setShowEventModal(false);
      setEditingEvent(null);
      fetchEvents();
      fetchStats();
    } catch (err) {
      setToast({ message: err.message || 'Operation failed', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(id);
      setToast({ message: 'Event deleted!', type: 'success' });
      fetchEvents();
      fetchStats();
    } catch (err) {
      setToast({ message: err.message || 'Delete failed', type: 'error' });
    }
  };

  const paymentStatusBadge = (status) => {
    const styles = { Success: 'bg-emerald-100 text-emerald-700', Failed: 'bg-red-100 text-red-700', Pending: 'bg-amber-100 text-amber-700' };
    return <span className={`badge ${styles[status] || styles.Pending}`}>{status}</span>;
  };

  const tabs = [
    { id: 'stats', label: 'Dashboard', icon: '📊' },
    { id: 'events', label: 'Events', icon: '📅' },
    { id: 'bookings', label: 'Bookings', icon: '🎫' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <Spinner size={48} color="#4f46e5" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {showEventModal && (
        <EventFormModal
          event={editingEvent}
          onSubmit={handleCreateOrUpdate}
          onClose={() => { setShowEventModal(false); setEditingEvent(null); }}
          isLoading={isSubmitting}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard 🛡️</h1>
          <p className="text-gray-500 text-sm">Manage events, bookings, and view analytics</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 max-w-md">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ─── Stats Tab ─── */}
        {activeTab === 'stats' && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Students', value: stats?.totalStudents || 0, icon: '🎓', color: 'from-blue-500 to-indigo-600' },
                { label: 'Total Events', value: stats?.totalEvents || 0, icon: '📅', color: 'from-purple-500 to-pink-600' },
                { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: '🎫', color: 'from-amber-500 to-orange-600' },
                { label: 'Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`, icon: '💰', color: 'from-emerald-500 to-teal-600' },
              ].map((card) => (
                <div key={card.label} className="relative overflow-hidden rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
                  <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${card.color} opacity-10 rounded-bl-[40px]`} />
                  <span className="text-2xl">{card.icon}</span>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
                  <p className="text-sm text-gray-500">{card.label}</p>
                </div>
              ))}
            </div>

            {/* Recent Bookings */}
            <h3 className="text-lg font-bold text-gray-900 mb-3">Recent Bookings</h3>
            {stats?.recentBookings?.length > 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Student</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Event</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Tickets</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Amount</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Payment</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {stats.recentBookings.map((b) => (
                        <tr key={b._id} className="hover:bg-gray-50/50">
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900">{b.userId?.name || b.name}</div>
                            <div className="text-xs text-gray-400">{b.userId?.email || b.email}</div>
                          </td>
                          <td className="px-4 py-3 text-gray-700">{b.eventId?.eventName || 'N/A'}</td>
                          <td className="px-4 py-3 text-gray-700">{b.ticketsBooked}</td>
                          <td className="px-4 py-3 font-medium text-gray-900">₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3">{paymentStatusBadge(b.paymentStatus)}</td>
                          <td className="px-4 py-3 text-gray-500">{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="card text-center py-8 text-gray-400">No bookings yet</div>
            )}
          </div>
        )}

        {/* ─── Events Tab ─── */}
        {activeTab === 'events' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Manage Events</h2>
              <button onClick={() => { setEditingEvent(null); setShowEventModal(true); }} className="btn-primary" id="create-event-btn">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span>Create Event</span>
              </button>
            </div>

            {events.length === 0 ? (
              <div className="card text-center py-12 text-gray-400">
                <p className="text-lg font-medium mb-2">No events created</p>
                <p className="text-sm">Click "Create Event" to add your first event</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {events.map((event) => (
                  <div key={event._id} className="card">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">{event.eventName}</h3>
                      <span className="badge bg-indigo-50 text-indigo-700">{event.department}</span>
                    </div>
                    <div className="space-y-1.5 text-sm text-gray-500 mb-3">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                        <span>{new Date(event.dateTime).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                        <span>{event.venue}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div>
                        <span className="text-lg font-bold text-gray-900">₹{event.ticketPrice}</span>
                        <span className="text-xs text-gray-400 ml-1">• {event.availableTickets} left</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingEvent(event); setShowEventModal(true); }}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                        <button onClick={() => handleDeleteEvent(event._id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── Bookings Tab ─── */}
        {activeTab === 'bookings' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">All Student Bookings</h2>
              <button onClick={fetchBookings} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>

            {bookings.length === 0 ? (
              <div className="card text-center py-12 text-gray-400">No bookings found</div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm" id="admin-bookings-table">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Student</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Event</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Tickets</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Amount</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Payment</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Payment ID</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {bookings.map((b) => (
                        <tr key={b._id} className="hover:bg-gray-50/50">
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900">{b.userId?.name || b.name}</div>
                            <div className="text-xs text-gray-400">{b.userId?.email || b.email}</div>
                          </td>
                          <td className="px-4 py-3 text-gray-700">{b.eventId?.eventName || 'N/A'}</td>
                          <td className="px-4 py-3 text-gray-700">{b.ticketsBooked}</td>
                          <td className="px-4 py-3 font-medium text-gray-900">₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3">{paymentStatusBadge(b.paymentStatus)}</td>
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.paymentId || '—'}</td>
                          <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
