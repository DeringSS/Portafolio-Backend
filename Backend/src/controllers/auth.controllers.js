import { loginUsuario } from '../services/auth.services.js';

export async function login(req, res) {
  const { email, password } = req.body;
  const result = await loginUsuario(email, password);
  return res.status(200).json(result);
}

export async function me(req, res) {
  return res.status(200).json({ user: req.user });
}
