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
    async getMyBookings(req, res, next) {
        try {
            const bookings = await bookingService.getMyBookings(
            req.user.userId
            );

            return res.status(200).json(bookings);
        } catch (error) {
            next(error);
        }
    },
    async cancelBooking(req, res, next) {
        try {
            const booking = await bookingService.cancelBooking(
            req.user.userId,
            req.params.id
            );

            return res.status(200).json(booking);
        } catch (error) {
            next(error);
        }
    },

  };
}