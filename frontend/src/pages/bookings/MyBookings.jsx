
import { useEffect, useState } from 'react';
import { getMyBookings, cancelBooking } from '../../api/bookings';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  async function fetchBookings() {
    setLoading(true);
    setError('');

    try {
      const response = await getMyBookings();
      setBookings(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message || 'Failed to load bookings.'
      );
    } finally {
      setLoading(false);
    }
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
    <div className="min-h-screen bg-slate-950 px-8 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">My Bookings</h1>

        <p className="mb-8 mt-3 text-slate-400">
          View and manage your event bookings.
        </p>

        {message && (
          <p className="mb-6 rounded-lg bg-green-900/30 p-4 text-green-400">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-6 text-red-400">{error}</p>
        )}

        {loading && (
          <p className="text-slate-400">Loading bookings...</p>
        )}

        {!loading && !error && bookings.length === 0 && (
          <p className="text-slate-400">
            You haven't booked any events yet.
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-xl font-bold">
                  {booking.event.name}
                </h2>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    booking.status === 'CONFIRMED'
                      ? 'bg-green-900/40 text-green-400'
                      : 'bg-red-900/40 text-red-400'
                  }`}
                >
                  {booking.status}
                </span>
              </div>

              <p className="mt-3 text-slate-400">
                {booking.event.venue}
              </p>

              <div className="mt-5 space-y-3 text-sm">
                <p>
                  <span className="text-slate-400">Date: </span>
                  {new Date(
                    booking.event.dateTime
                  ).toLocaleString()}
                </p>

                <p>
                  <span className="text-slate-400">Tickets: </span>
                  {booking.tickets}
                </p>

                <p>
                  <span className="text-slate-400">Total: </span>
                  <span className="font-semibold text-green-400">
                    ₹{Number(booking.totalPrice).toFixed(2)}
                  </span>
                </p>

                <p>
                  <span className="text-slate-400">Booked on: </span>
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
                    className="mt-6 w-full rounded-lg bg-red-600 py-3 font-semibold hover:bg-red-700 disabled:opacity-50"
                  >
                    {cancellingId === booking.id
                      ? 'Cancelling...'
                      : 'Cancel Booking'}
                  </button>
                )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MyBookings;
