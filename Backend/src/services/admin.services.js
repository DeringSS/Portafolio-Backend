import { getResumenAdminModel } from '../models/admin.models.js';

export async function getResumenAdminService(supabaseClient) {
  return await getResumenAdminModel(supabaseClient);
}
