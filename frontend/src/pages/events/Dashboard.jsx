import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getEvents } from '../../api/events';
import { createBooking } from '../../api/bookings';

const emptyFilters = {
  name: '', venue: '', category: '', startDate: '', endDate: '', minPrice: '', maxPrice: '',
};
const filterFields = [
  ['venue', 'Venue', 'text'], ['category', 'Category', 'text'],
  ['startDate', 'From date', 'date'], ['endDate', 'Through date', 'date'],
  ['minPrice', 'Minimum price (₹)', 'number'], ['maxPrice', 'Maximum price (₹)', 'number'],
];
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const dateFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [filterError, setFilterError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const dialog = useRef(null);
  const pendingEventId = location.state?.eventId;
  const bookingEvent = selectedEvent ?? (pendingEventId ? events.find(
    (event) => event.id === pendingEventId && event.availableSeats > 0
  ) : null);
  const active = Object.values(applied).filter(Boolean).length;

  useEffect(() => {
    let current = true;
    const params = Object.fromEntries(Object.entries(applied).filter(([, value]) => value !== ''));
    if (params.endDate) params.endDate = new Date(params.endDate + 'T23:59:59.999').toISOString();
    if (params.startDate) params.startDate = new Date(params.startDate + 'T00:00:00').toISOString();

    getEvents(params).then((response) => {
      if (current) {
        setEvents(response.data);
        setError('');
      }
    }).catch((error) => {
      if (current) setError(error.response?.data?.message || 'Could not load events.');
    }).finally(() => {
      if (current) setLoading(false);
    });

    return () => { current = false; };
  }, [applied, refresh]);

  useEffect(() => {
    if (bookingEvent && !dialog.current.open) dialog.current.showModal();
  }, [bookingEvent]);

  function apply(next) {
    setLoading(true);
    setError('');
    setFilterError('');
    setFilters(next);
    setApplied({ ...next });
  }

  function search(event) {
    event.preventDefault();
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      setFilterError('Choose an end date on or after the start date.');
      return;
    }
    if (filters.minPrice && filters.maxPrice && Number(filters.minPrice) > Number(filters.maxPrice)) {
      setFilterError('Maximum price must be at least the minimum price.');
      return;
    }
    apply(Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, value.trim()])));
  }

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  function openBooking(event) {
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { eventId: event.id } });
      return;
    }
    setTickets(1);
    setBookingError('');
    setSelectedEvent(event);
  }

  function closeBooking() {
    dialog.current?.close();
    setSelectedEvent(null);
    if (pendingEventId) navigate('/dashboard', { replace: true, state: null });
  }

  async function book(event) {
    event.preventDefault();
    setBookingLoading(true);
    setBookingError('');
    setBookingMessage('');
    try {
      await createBooking({ eventId: bookingEvent.id, tickets: Number(tickets) });
      closeBooking();
      setBookingMessage('Your tickets are booked.');
      setLoading(true);
      setRefresh((value) => value + 1);
    } catch (error) {
      setBookingError(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <main className="shell discovery">
      <section className="event-hero">
        <div className="hero-content">
          <h1>Make plans.<br /><em>Go live.</em></h1>
          <p>Find your next concert, workshop, or night out.</p>
          <a className="button primary" href="#event-search">Explore events <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section id="event-search" aria-labelledby="events-heading">
        <div className="section-heading">
          <h2 id="events-heading">Upcoming events</h2>
          {!loading && !error && <span role="status">{events.length} {events.length === 1 ? 'event' : 'events'}</span>}
        </div>

        <form className="search-panel" onSubmit={search}>
          <div className="search-row">
            <label className="search-input">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Event name</span>
              <input name="name" type="search" placeholder="Search by event name" value={filters.name} onChange={updateFilter} />
            </label>
            <button className="button primary" type="submit">Search events</button>
          </div>
          <details className="event-filters">
            <summary>More filters {active > Number(Boolean(applied.name)) && '· Applied'}</summary>
            <div className="filter-fields">
              {filterFields.map(([name, label, type]) => (
                <label className="field" key={name}>{label}
                  <input name={name} type={type} value={filters[name]} onChange={updateFilter}
                    min={type === 'number' ? '0' : undefined} step={type === 'number' ? '0.01' : undefined} />
                </label>
              ))}
            </div>
            <button className="button secondary" type="submit">Apply filters</button>
          </details>
          {(active > 0 || Object.values(filters).some(Boolean)) && (
            <button className="text-button" type="button" onClick={() => apply(emptyFilters)}>Clear filters</button>
          )}
          {filterError && <p className="notice error" role="alert">{filterError}</p>}
        </form>

        {bookingMessage && <p className="notice success" role="status">{bookingMessage} <Link to="/bookings">View bookings</Link></p>}
        {pendingEventId && !loading && !error && !bookingEvent && (
          <p className="notice" role="status">This event is no longer available to book.</p>
        )}
        {loading ? (
          <p className="empty-state" role="status">Loading events…</p>
        ) : error ? (
          <div className="empty-state"><p role="alert">{error}</p>
            <button className="button secondary" onClick={() => apply(applied)}>Try again</button>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <h3>{active ? 'No matching events' : 'No upcoming events'}</h3>
            {active && <button className="button secondary" onClick={() => apply(emptyFilters)}>Show all events</button>}
          </div>
        ) : (
          <div className="event-grid">
            {events.map((event) => (
              <article key={event.id} className="event-card">
                <div className="event-card-content">
                  <span className="event-category">{event.category}</span>
                  <h3>{event.name}</h3>
                  <p className="event-date"><time dateTime={event.dateTime}>{dateFormat.format(new Date(event.dateTime))}</time></p>
                  <p className="event-venue">{event.venue}</p>
                </div>
                <div className="event-card-footer">
                  <div><strong>{money.format(event.ticketPrice)}</strong>
                    <span>{event.availableSeats > 0 ? `${event.availableSeats} seats left` : 'No seats left'}</span>
                  </div>
                  <button className="button secondary" disabled={event.availableSeats < 1}
                    onClick={() => openBooking(event)}>{event.availableSeats > 0 ? 'Book tickets' : 'Sold out'}</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {bookingEvent && (
        <dialog ref={dialog} className="booking-dialog" aria-labelledby="booking-heading"
          onCancel={(event) => {
            event.preventDefault();
            if (!bookingLoading) closeBooking();
          }}>
          <h2 id="booking-heading">Book tickets</h2>
          <p>{bookingEvent.name}</p>
          <p className="event-venue">{money.format(bookingEvent.ticketPrice)} per ticket · {bookingEvent.availableSeats} seats left</p>
          <form onSubmit={book}>
            <label className="field">Number of tickets
              <input type="number" min="1" max={bookingEvent.availableSeats} value={tickets}
                onChange={(event) => setTickets(event.target.value)} required disabled={bookingLoading} />
            </label>
            <p className="booking-total">Total <strong>{money.format(Number(bookingEvent.ticketPrice) * Number(tickets))}</strong></p>
            {bookingError && <p className="notice error" role="alert">{bookingError}</p>}
            <div className="dialog-actions">
              <button className="button secondary" type="button" onClick={closeBooking} disabled={bookingLoading}>Close</button>
              <button className="button primary" disabled={bookingLoading}>
                {bookingLoading ? 'Booking…' : 'Confirm booking'}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </main>
  );
}

export default Dashboard;
