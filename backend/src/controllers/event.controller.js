
export function createEventController(eventService) {
  return {
    async createEvent(req, res, next) {
      try {
        const event = await eventService.createEvent(req.body);

        return res.status(201).json(event);
      } catch (error) {
        next(error);
      }
    },
    async listUpcomingEvents(req, res, next) {
        try {
            const events = await eventService.listUpcomingEvents();

            return res.status(200).json(events);
        } catch (error) {
            next(error);
        }
    },
    async searchEvents(req, res, next) {
        try {
            const events = await eventService.searchEvents(req.query);

            return res.status(200).json(events);
        } catch (error) {
            next(error);
        }
    },
    async updateEvent(req, res, next) {
        try {
            const event = await eventService.updateEvent(
            req.params.id,
            req.body
            );

            return res.status(200).json(event);
        } catch (error) {
            next(error);
        }
    },
    async deleteEvent(req, res, next) {
        try {
            const event = await eventService.deleteEvent(req.params.id);

            return res.status(200).json({
            message: 'Event deleted successfully',
            event,
            });
        } catch (error) {
            next(error);
        }
    },

    async addSeats(req, res, next) {
        try {
            const event = await eventService.addSeats(
            req.params.id,
            req.body.seats
            );

            return res.status(200).json(event);
        } catch (error) {
            next(error);
        }
    },

  };
  
}
