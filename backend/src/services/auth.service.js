import { AppError } from '../utils/AppError.js';
import { validateRegistration } from '../validators/auth.validator.js';

export async function registerUser(
  { name, email, password },
  { userRepository, passwordHasher }
) {
//checking name input validation
validateRegistration({ name, email, password });

if (!name || !name.trim()) {
  throw new AppError('Name is required', 400);
}

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new AppError('Invalid email', 400);
}

if (!password || !password.trim()) {
  throw new AppError('Password is required', 400);
}
// checking whether email exist
const existingUser = await userRepository.findByEmail(email);

if (existingUser) {
  throw new AppError('Email already registered', 409);
}
  

  // 2. Hash the password
  const passwordHash = await passwordHasher.hash(password);

  // 3. Save the user
  const user = await userRepository.create({
    name,
    email,
    passwordHash
  });

  // 4. Return the created user
  return user;
}



export async function loginUser(
  { email, password },
  { userRepository, passwordHasher, tokenGenerator }
) {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await userRepository.findByEmail(email);

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await passwordHasher.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = tokenGenerator.generate({
    userId: user.id,
    role: user.role,
  });

  const { passwordHash, ...safeUser } = user;

  return {
    user: safeUser,
    token,
  };
}
