import { AppError } from '../utils/appError.js';

export async function uploadFileModel(supabaseClient, bucket, path, buffer, contentType) {
  const { error } = await supabaseClient.storage
    .from(bucket)
    .upload(path, buffer, {
      contentType,
      upsert: false,
    });

  if (error) {
    const status = Number(error.statusCode || error.status || 500);
    if (status === 403) {
      throw new AppError('No tienes permisos para subir archivos a Storage', 403);
    }
    if (status === 413) {
      throw new AppError('El archivo excede el tamaño máximo permitido', 413);
    }
    throw new AppError('No se pudo subir el archivo a Storage', 500);
  }

  const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
  return {
    url: data.publicUrl,
    path,
  };
}

export async function removeFileModel(supabaseClient, bucket, path) {
  const { error } = await supabaseClient.storage.from(bucket).remove([path]);
  if (error) throw error;
  return true;
}
