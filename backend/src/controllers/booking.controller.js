export function createBookingController(bookingService) {
  return {
    async createBooking(req, res, next) {
      try {
        const booking = await bookingService.createBooking(
          req.user.userId,
          req.body
        );

        return res.status(201).json(booking);
      } catch (error) {
        next(error);
      }
    },
  };
}