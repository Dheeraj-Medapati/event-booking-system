
export function createAuthController(authService) {
  return {
    async register(req, res, next) {
      try {
        const user = await authService.registerUser(req.body);

        return res.status(201).json(user);
      } catch (error) {
        next(error);
      }
    },
  };
}
