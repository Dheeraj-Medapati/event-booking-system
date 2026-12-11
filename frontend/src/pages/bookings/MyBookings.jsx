
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../../api/bookings';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  function fetchBookings() {
    return getMyBookings().then((response) => {
      setBookings(response.data);
    }).catch((error) => {
      setError(error.response?.data?.message || 'Failed to load bookings.');
    }).finally(() => {
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  async function handleCancel(bookingId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    setCancellingId(bookingId);
    setError('');
    setMessage('');

    try {
      await cancelBooking(bookingId);
      setMessage('Booking cancelled successfully!');
      setLoading(true);
      await fetchBookings();
    } catch (error) {
      setError(
        error.response?.data?.message || 'Cancellation failed.'
      );
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <main className="shell account-page">
      <h1 className="page-title">My Bookings</h1>

      <p className="account-intro">
        View and manage your event bookings.
      </p>

      {message && (
        <p className="notice success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="notice error" role="alert">{error}</p>
      )}

      {loading && (
        <p className="empty-state" role="status">Loading bookings…</p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty-state">
          <h2>You haven’t booked any events yet.</h2>
          <Link className="button primary" to="/dashboard">Explore events</Link>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {!loading && bookings.map((booking) => (
          <div
            key={booking.id}
            className="event-card p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold">
                {booking.event.name}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  booking.status === 'CONFIRMED'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-stone-100 text-stone-700'
                }`}
              >
                {booking.status}
              </span>
            </div>

            <p className="mt-3 event-venue">
              {booking.event.venue}
            </p>

            <div className="mt-5 space-y-3 text-sm">
              <p>
                <span className="event-venue">Date: </span>
                {new Date(
                  booking.event.dateTime
                ).toLocaleString()}
              </p>

              <p>
                <span className="event-venue">Tickets: </span>
                {booking.tickets}
              </p>

              <p>
                <span className="event-venue">Total: </span>
                <span className="font-semibold">
                  ₹{Number(booking.totalPrice).toFixed(2)}
                </span>
              </p>

              <p>
                <span className="event-venue">Booked on: </span>
                {new Date(
                  booking.bookedAt
                ).toLocaleString()}
              </p>
            </div>

            {booking.status === 'CONFIRMED' &&
              new Date(booking.event.dateTime) > new Date() && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  disabled={cancellingId === booking.id}
                  className="button secondary mt-6 self-start"
                >
                  {cancellingId === booking.id
                    ? 'Cancelling...'
                    : 'Cancel Booking'}
                </button>
              )}
          </div>
        ))}
      </div>
    </main>
  );
}

export default MyBookings;
