
import { useState, useEffect } from 'react';
import {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} from '../../api/events';

function AdminDashboard() {
  const initialForm = {
    eventCode: '',
    name: '',
    venue: '',
    category: '',
    dateTime: '',
    ticketPrice: '',
    totalSeats: '',
  };

  const [form, setForm] = useState(initialForm);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [editingEvent, setEditingEvent] = useState(null);

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function fetchEvents() {
    setEventsLoading(true);
    setEventsError('');

    try {
      const response = await getEvents();
      setEvents(response.data);
    } catch (error) {
      setEventsError(
        error.response?.data?.message || 'Failed to load events.'
      );
    } finally {
      setEventsLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  function handleEdit(event) {
    setEditingEvent(event);

    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime)
        .toISOString()
        .slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      totalSeats: String(event.totalSeats),
    });

    setMessage('');
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  function handleCancelEdit() {
    setEditingEvent(null);
    setForm(initialForm);
    setMessage('');
    setError('');
  }

  async function handleDelete(eventId) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this event?'
  );

  if (!confirmed) return;

  setMessage('');
  setError('');

  try {
    await deleteEvent(eventId);
    setMessage('Event deleted successfully!');
    await fetchEvents();
  } catch (error) {
    setError(
      error.response?.data?.message || 'Failed to delete event.'
    );
  }
}


  async function handleAddSeats(eventId) {
  const seats = window.prompt('How many seats do you want to add?');

  if (seats === null) return;

  const seatCount = Number(seats);

  if (!Number.isInteger(seatCount) || seatCount < 1) {
    setError('Please enter a valid positive whole number.');
    return;
  }

  setMessage('');
  setError('');

  try {
    await addSeats(eventId, seatCount);
    setMessage(`${seatCount} seats added successfully!`);
    await fetchEvents();
  } catch (error) {
     console.error('Add seats error:', error);

    setError(
        error.response?.data?.message ||
        error.message ||
        'Failed to add seats.'
    );
  }
}


  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setMessage('');
    setError('');

    try {
      const eventData = {
        ...form,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
      };

      if (editingEvent) {
        await updateEvent(editingEvent.id, eventData);
        setMessage('Event updated successfully!');
        setEditingEvent(null);
      } else {
        await createEvent(eventData);
        setMessage('Event created successfully!');
      }

      setForm(initialForm);
      await fetchEvents();
    } catch (error) {
      setError(
        error.response?.data?.message || 'Failed to save event.'
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500';

  return (
    <div className="min-h-screen bg-slate-950 px-8 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>

        <p className="mb-8 mt-3 text-slate-400">
          Create and manage events.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-3xl space-y-5 rounded-xl border border-slate-800 bg-slate-900 p-6"
        >
          <h2 className="text-xl font-semibold">
            {editingEvent ? 'Edit Event' : 'Create New Event'}
          </h2>

          {[
            ['eventCode', 'Event Code'],
            ['name', 'Event Name'],
            ['venue', 'Venue'],
            ['category', 'Category'],
          ].map(([name, label]) => (
            <div key={name}>
              <label className="mb-2 block text-sm text-slate-300">
                {label}
              </label>

              <input
                name={name}
                value={form[name]}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          ))}

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Event Date and Time
            </label>

            <input
              type="datetime-local"
              name="dateTime"
              value={form.dateTime}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Ticket Price (₹)
            </label>

            <input
              type="number"
              name="ticketPrice"
              value={form.ticketPrice}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Total Seats
            </label>

            <input
              type="number"
              name="totalSeats"
              value={form.totalSeats}
              onChange={handleChange}
              min="1"
              step="1"
              required
              className={inputClass}
            />
          </div>

          {message && (
            <p className="text-green-400">{message}</p>
          )}

          {error && (
            <p className="text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading
              ? 'Saving...'
              : editingEvent
                ? 'Update Event'
                : 'Create Event'}
          </button>

          {editingEvent && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="w-full rounded-lg bg-slate-700 py-3 font-semibold hover:bg-slate-600"
            >
              Cancel Editing
            </button>
          )}
        </form>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">Manage Events</h2>

          {eventsLoading && (
            <p className="text-slate-400">Loading events...</p>
          )}

          {eventsError && (
            <p className="text-red-400">{eventsError}</p>
          )}

          {!eventsLoading && !eventsError && events.length === 0 && (
            <p className="text-slate-400">No events found.</p>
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

                <div className="mt-5 space-y-2 text-sm text-slate-300">
                  <p>Code: {event.eventCode}</p>

                  <p>
                    Date: {new Date(event.dateTime).toLocaleString()}
                  </p>

                  <p>
                    Price: ₹{Number(event.ticketPrice).toFixed(2)}
                  </p>

                  <p>Total Seats: {event.totalSeats}</p>

                  <p>Available Seats: {event.availableSeats}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleEdit(event)}
                  className="mt-5 w-full rounded-lg bg-amber-600 py-2 font-semibold hover:bg-amber-700"
                >
                  Edit Event
                </button>

                <button
                    type="button"
                    onClick={() => handleDelete(event.id)}
                    className="mt-3 w-full rounded-lg bg-red-600 py-2 font-semibold hover:bg-red-700"
                    >
                    Delete Event
                </button>

                <button
                    type="button"
                    onClick={() => handleAddSeats(event.id)}
                    className="mt-3 w-full rounded-lg bg-emerald-600 py-2 font-semibold hover:bg-emerald-700"
                    >
                    Add Seats
                </button>


              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
