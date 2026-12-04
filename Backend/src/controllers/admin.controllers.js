import { getResumenAdminService } from '../services/admin.services.js';

export async function getResumenAdminController(req, res) {
  const resumen = await getResumenAdminService(req.supabase);
  return res.status(200).json(resumen);
}
