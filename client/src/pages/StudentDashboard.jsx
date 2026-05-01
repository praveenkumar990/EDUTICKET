import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEvents, createBooking, processPayment, getMyBookings } from '../api/axiosClient';
import EventCard from '../components/EventCard';
import PaymentModal from '../components/PaymentModal';
import PaymentResult from '../components/PaymentResult';
import ProfileSection from '../components/ProfileSection';
import Toast from '../components/Toast';
import Spinner, { FullPageSpinner } from '../components/Spinner';
import emailjs from '@emailjs/browser';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('events');

  // Events state
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);

  // Booking state
  const [ticketsBooked, setTicketsBooked] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);

  // Payment state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  // My bookings state
  const [myBookings, setMyBookings] = useState([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  const fetchEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    try {
      const res = await getEvents();
      setEvents(res.data.data);
    } catch (err) {
      setToast({ message: err.message || 'Failed to load events', type: 'error' });
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  const fetchMyBookings = useCallback(async () => {
    setIsLoadingBookings(true);
    try {
      const res = await getMyBookings();
      setMyBookings(res.data.data);
    } catch (err) {
      setToast({ message: err.message || 'Failed to load bookings', type: 'error' });
    } finally {
      setIsLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (activeTab === 'bookings') fetchMyBookings();
  }, [activeTab, fetchMyBookings]);

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setTicketsBooked('');
    setTicketError('');
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    const num = parseInt(ticketsBooked, 10);
    if (!num || num < 1) { setTicketError('Enter at least 1 ticket'); return; }
    if (num > selectedEvent.availableTickets) { setTicketError(`Only ${selectedEvent.availableTickets} available`); return; }

    setIsBooking(true);
    try {
      const res = await createBooking({ eventId: selectedEvent._id, ticketsBooked: num });
      setPendingBooking(res.data.data);
      setShowPaymentModal(true);
      // Update local event availability
      setEvents((prev) => prev.map((e) => e._id === selectedEvent._id ? { ...e, availableTickets: res.data.data.remainingTickets } : e));
    } catch (err) {
      setToast({ message: err.message || 'Booking failed', type: 'error' });
    } finally {
      setIsBooking(false);
    }
  };

  const handlePaymentComplete = async () => {
    try {
      const res = await processPayment(pendingBooking.bookingId);
      setShowPaymentModal(false);
      setPaymentResult(res.data.data);
      if (res.data.data.paymentStatus === 'Success') {
        setToast({ message: 'Payment successful!', type: 'success' });

        // Send email notification using EmailJS
        const templateParams = {
          to_email: user?.email,
          user_email: user?.email,
          user_name: user?.name || 'User',
          event_name: selectedEvent?.eventName || 'Event',
          date: selectedEvent?.dateTime ? new Date(selectedEvent.dateTime).toLocaleDateString() : 'TBD',
          payment_status: 'Successful'
        };

        emailjs.send(
          'service_wu8boia',
          'template_nbqpf0i',
          templateParams,
          'foAeiyBGTnBABXXBk'
        ).then(
          (response) => console.log('Email sent successfully!', response.status, response.text),
          (err) => console.error('Failed to send email.', err)
        );

      } else {
        setToast({ message: 'Payment failed. Tickets released.', type: 'error' });
        // Re-fetch events to get updated ticket counts
        fetchEvents();
      }
    } catch (err) {
      setShowPaymentModal(false);
      setToast({ message: err.message || 'Payment error', type: 'error' });
    }
  };

  const handleRetryPayment = () => {
    setPaymentResult(null);
    // Need to re-book since tickets were released on failure
    setSelectedEvent(null);
    setTicketsBooked('');
    fetchEvents();
  };

  const totalAmount = ticketsBooked && !isNaN(ticketsBooked) && selectedEvent
    ? parseInt(ticketsBooked, 10) * selectedEvent.ticketPrice : 0;

  const tabs = [
    { id: 'events', label: 'Browse Events', icon: '📅' },
    { id: 'bookings', label: 'My Bookings', icon: '🎫' },
    { id: 'profile', label: 'Profile', icon: '👤' },
  ];

  const paymentStatusBadge = (status) => {
    const styles = {
      Success: 'bg-emerald-100 text-emerald-700',
      Failed: 'bg-red-100 text-red-700',
      Pending: 'bg-amber-100 text-amber-700',
    };
    return <span className={`badge ${styles[status] || styles.Pending}`}>{status}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {showPaymentModal && pendingBooking && (
        <PaymentModal booking={pendingBooking} onPaymentComplete={handlePaymentComplete} onClose={() => setShowPaymentModal(false)} />
      )}
      {paymentResult && (
        <PaymentResult
          result={paymentResult}
          onViewBookings={() => { setPaymentResult(null); setSelectedEvent(null); setActiveTab('bookings'); }}
          onRetry={handleRetryPayment}
          onClose={() => { setPaymentResult(null); setSelectedEvent(null); }}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 text-sm">Browse events and book your tickets</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 max-w-md">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ─── Events Tab ─── */}
        {activeTab === 'events' && (
          <>
            {isLoadingEvents ? (
              <div className="flex justify-center py-20"><Spinner size={40} color="#4f46e5" /></div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Event list */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Upcoming Events</h2>
                    <button onClick={fetchEvents} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Refresh
                    </button>
                  </div>
                  <div className="space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                    {events.map((event) => (
                      <EventCard key={event._id} event={event} isSelected={selectedEvent?._id === event._id} onSelect={handleSelectEvent} />
                    ))}
                    {events.length === 0 && (
                      <div className="text-center py-12 text-gray-400">
                        <p className="text-lg font-medium">No events available</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Booking form */}
                <div className="lg:sticky lg:top-24 lg:self-start">
                  {selectedEvent ? (
                    <div className="card animate-fade-in">
                      <h2 className="text-lg font-bold text-gray-900 mb-1">Book Tickets</h2>
                      <p className="text-sm text-gray-500 mb-4">
                        For <span className="font-semibold text-indigo-600">{selectedEvent.eventName}</span>
                      </p>
                      {/* Auto-filled user info */}
                      <div className="bg-gray-50 rounded-lg p-3 mb-4 space-y-1 text-sm">
                        <div className="flex justify-between"><span className="text-gray-500">Name</span><span className="font-medium text-gray-800">{user?.name}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Email</span><span className="text-gray-800">{user?.email}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Department</span><span className="text-gray-800">{user?.department || 'N/A'}</span></div>
                      </div>

                      <form onSubmit={handleBookSubmit} className="space-y-4">
                        <div>
                          <label htmlFor="tickets" className="block text-sm font-medium text-gray-700 mb-1">Number of Tickets</label>
                          <input type="number" id="tickets" min="1" max={selectedEvent.availableTickets} value={ticketsBooked}
                            onChange={(e) => { setTicketsBooked(e.target.value); setTicketError(''); }}
                            placeholder={`Max ${selectedEvent.availableTickets}`}
                            className={`input-field ${ticketError ? 'input-error' : ''}`} />
                          {ticketError && <p className="mt-1 text-xs text-red-500">{ticketError}</p>}
                          {totalAmount > 0 && !ticketError && (
                            <div className="mt-2 flex items-center justify-between bg-indigo-50 rounded-lg px-3 py-2">
                              <span className="text-sm text-indigo-600 font-medium">Total Amount</span>
                              <span className="text-lg font-bold text-indigo-700">₹{totalAmount.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                        </div>
                        <button type="submit" disabled={isBooking || !ticketsBooked} className="btn-primary w-full" id="proceed-to-pay-btn">
                          {isBooking ? <><Spinner size={18} color="white" /><span>Processing...</span></> : (
                            <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" /></svg><span>Proceed to Payment</span></>
                          )}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="card flex flex-col items-center justify-center py-12 text-center animate-fade-in">
                      <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243l-1.59-1.59" />
                        </svg>
                      </div>
                      <h3 className="text-base font-semibold text-gray-700 mb-1">Select an Event</h3>
                      <p className="text-sm text-gray-400 max-w-xs">Click on an event card to start booking tickets</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── My Bookings Tab ─── */}
        {activeTab === 'bookings' && (
          <div className="animate-fade-in">
            <h2 className="text-lg font-bold text-gray-900 mb-4">My Booking History</h2>
            {isLoadingBookings ? (
              <div className="flex justify-center py-20"><Spinner size={40} color="#4f46e5" /></div>
            ) : myBookings.length === 0 ? (
              <div className="card text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎫</span>
                </div>
                <h3 className="font-semibold text-gray-700 mb-1">No bookings yet</h3>
                <p className="text-sm text-gray-400">Book your first event from the Browse Events tab</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myBookings.map((b) => (
                  <div key={b._id} className="card">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{b.eventId?.eventName || 'Unknown Event'}</h3>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {b.eventId?.venue} • {b.eventId?.dateTime ? new Date(b.eventId.dateTime).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : ''}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
                          <span>{b.ticketsBooked} ticket{b.ticketsBooked !== 1 ? 's' : ''}</span>
                          <span>•</span>
                          <span className="font-semibold">₹{b.totalAmount?.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        {paymentStatusBadge(b.paymentStatus)}
                        {b.paymentId && <span className="text-xs text-gray-400 font-mono">{b.paymentId}</span>}
                        <span className="text-xs text-gray-400">{new Date(b.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── Profile Tab ─── */}
        {activeTab === 'profile' && (
          <div className="animate-fade-in">
            <ProfileSection />
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
