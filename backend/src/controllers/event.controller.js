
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
  };
}
