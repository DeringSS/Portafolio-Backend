import { env } from './src/config/env.js';
import app from './src/app.js';
import { testConnection } from './src/config/supabaseClient.js';

async function startServer() {
  try {
    await testConnection();
    console.log('✅ Conexión a la base de datos establecida correctamente');

    const server = app.listen(env.port, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = (signal) => {
      console.log(`\n${signal} recibido. Cerrando servidor...`);
      server.close(() => {
        console.log('Servidor cerrado correctamente.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

startServer();
