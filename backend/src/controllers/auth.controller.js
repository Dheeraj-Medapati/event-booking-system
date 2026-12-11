
export function createAuthController(authService) {
  return {
    
    async register(req, res, next) {
    try {
        const user = await authService.registerUser(req.body);

        const { passwordHash, ...safeUser } = user;

        return res.status(201).json(safeUser);
    } catch (error) {
        next(error);
    }
    },


    async login(req, res, next) {
      try {
        const result = await authService.loginUser(req.body);
        return res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    },
  };
}
