
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEvents } from '../../api/events';
import { createBooking } from '../../api/bookings';

function Dashboard() {
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

    let userRole = null;

    try {
    userRole = JSON.parse(
        atob(token.split('.')[1])
    ).role;
    } catch {
    userRole = null;
    }

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
  });

  async function fetchEvents(searchFilters = {}) {
    setLoading(true);
    setError('');

    try {
      const params = Object.fromEntries(
        Object.entries(searchFilters).filter(
          ([, value]) => value !== ''
        )
      );

      const response = await getEvents(params);
      setEvents(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message || 'Failed to load events.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  async function handleBooking(event) {
    event.preventDefault();

    setBookingLoading(true);
    setBookingMessage('');
    setBookingError('');

    try {
      await createBooking({
        eventId: selectedEvent.id,
        tickets: Number(tickets),
      });

      setBookingMessage('Tickets booked successfully!');
      setSelectedEvent(null);
      setTickets(1);

      await fetchEvents(filters);
    } catch (error) {
      setBookingError(
        error.response?.data?.message || 'Booking failed.'
      );
    } finally {
      setBookingLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSearch(event) {
    event.preventDefault();
    fetchEvents(filters);
  }

  function handleReset() {
    const emptyFilters = {
      name: '',
      venue: '',
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
    };

    setFilters(emptyFilters);
    fetchEvents();
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500';

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      
    <nav className="flex items-center justify-between border-b border-slate-800 px-8 py-5">
    <h1 className="text-2xl font-bold">
        Event<span className="text-blue-500">Hub</span>
    </h1>

    <div className="flex items-center gap-4">
        <button
        onClick={() => navigate('/bookings')}
        className="rounded-lg border border-slate-700 px-5 py-2 hover:bg-slate-800"
        >
        My Bookings
        </button>

            {userRole === 'ADMIN' && (
    <button
        onClick={() => navigate('/admin')}
        className="rounded-lg bg-purple-600 px-5 py-2 hover:bg-purple-700"
    >
        Admin Dashboard
    </button>
    )}

        <button
        onClick={handleLogout}
        className="rounded-lg bg-red-600 px-5 py-2 hover:bg-red-700"
        >
        Logout
        </button>
    </div>
    </nav>


      <main className="mx-auto max-w-6xl px-8 py-12">
        <h2 className="text-3xl font-bold">Upcoming Events</h2>

        <p className="mb-8 mt-3 text-slate-400">
          Discover and book exciting upcoming events.
        </p>

        {bookingMessage && (
          <p className="mb-6 rounded-lg bg-green-900/30 p-4 text-green-400">
            {bookingMessage}
          </p>
        )}

        <form
          onSubmit={handleSearch}
          className="mb-10 rounded-xl border border-slate-800 bg-slate-900 p-6"
        >
          <h3 className="mb-5 text-xl font-semibold">
            Find your event
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              name="name"
              value={filters.name}
              onChange={handleChange}
              placeholder="Event name"
              className={inputClass}
            />

            <input
              name="venue"
              value={filters.venue}
              onChange={handleChange}
              placeholder="Venue"
              className={inputClass}
            />

            <input
              name="category"
              value={filters.category}
              onChange={handleChange}
              placeholder="Category"
              className={inputClass}
            />

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Start date
              </label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                End date
              </label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleChange}
              placeholder="Minimum price"
              min="0"
              className={inputClass}
            />

            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Maximum price"
              min="0"
              className={inputClass}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              Search Events
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-700 px-6 py-3 hover:bg-slate-800"
            >
              Clear Filters
            </button>
          </div>
        </form>

        {loading && (
          <p className="text-slate-400">Loading events...</p>
        )}

        {error && (
          <p className="text-red-400">{error}</p>
        )}

        {!loading && !error && events.length === 0 && (
          <p className="text-slate-400">
            No events match your search.
          </p>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <span className="text-sm font-medium text-blue-400">
                {event.category}
              </span>

              <h3 className="mb-3 mt-2 text-xl font-bold">
                {event.name}
              </h3>

              <p className="text-sm text-slate-400">
                {event.venue}
              </p>

              <p className="mt-3 text-sm text-slate-400">
                {new Date(event.dateTime).toLocaleString()}
              </p>

              <div className="mt-5 flex items-center justify-between">
                <span className="font-semibold text-green-400">
                  ₹{Number(event.ticketPrice).toFixed(2)}
                </span>

                <span className="text-sm text-slate-400">
                  {event.availableSeats} seats left
                </span>
              </div>

              <button
                onClick={() => {
                  setSelectedEvent(event);
                  setTickets(1);
                  setBookingError('');
                }}
                disabled={event.availableSeats < 1}
                className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                Book Tickets
              </button>
            </div>
          ))}
        </div>

        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6">
              <h2 className="text-2xl font-bold">
                Book Tickets
              </h2>

              <p className="mt-3 text-slate-400">
                {selectedEvent.name}
              </p>

              <p className="mt-2 text-green-400">
                ₹{Number(selectedEvent.ticketPrice).toFixed(2)} per ticket
              </p>

              <form onSubmit={handleBooking}>
                <label className="mb-2 mt-5 block text-sm text-slate-300">
                  Number of tickets
                </label>

                <input
                  type="number"
                  min="1"
                  max={selectedEvent.availableSeats}
                  value={tickets}
                  onChange={(event) => setTickets(event.target.value)}
                  required
                  className={inputClass}
                />

                <p className="mt-3 text-slate-300">
                  Total: ₹{(
                    Number(selectedEvent.ticketPrice) * Number(tickets)
                  ).toFixed(2)}
                </p>

                {bookingError && (
                  <p className="mt-3 text-sm text-red-400">
                    {bookingError}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="submit"
                    disabled={
                      bookingLoading ||
                      !Number.isInteger(Number(tickets)) ||
                      Number(tickets) < 1 ||
                      Number(tickets) > selectedEvent.availableSeats
                    }
                    className="flex-1 rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
                  >
                    {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="rounded-lg border border-slate-700 px-4 py-3 hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
