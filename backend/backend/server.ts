import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';

const PORT = parseInt(process.env['PORT'] ?? '3001', 10);
const HOST = process.env['HOST'] ?? '0.0.0.0';

async function bootstrap(): Promise<void> {
  try {
    // ── Connect to MongoDB ──────────────────────────────────────────────────
    await connectDatabase();

    // ── Boot Express ────────────────────────────────────────────────────────
    const app = createApp();

    const server = app.listen(PORT, HOST, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════════════╗');
      console.log('║         🏠  Floorplan AI Backend Server           ║');
      console.log('╠══════════════════════════════════════════════════╣');
      console.log(`║  🌐  Listening on  http://${HOST}:${PORT}           ║`);
      console.log(`║  🛢️   MongoDB      connected                       ║`);
      console.log(`║  🤖  OpenAI        ${process.env['OPENAI_MODEL'] ?? 'gpt-4o'}                    ║`);
      console.log(`║  🌍  Env           ${(process.env['NODE_ENV'] ?? 'development').padEnd(28)}║`);
      console.log('╚══════════════════════════════════════════════════╝');
      console.log('');
      console.log('  Endpoints:');
      console.log(`  POST   http://localhost:${PORT}/api/generate`);
      console.log(`  POST   http://localhost:${PORT}/api/generate/validate`);
      console.log(`  GET    http://localhost:${PORT}/api/floorplans`);
      console.log(`  GET    http://localhost:${PORT}/api/floorplans/:id`);
      console.log(`  PUT    http://localhost:${PORT}/api/floorplans/:id`);
      console.log(`  DELETE http://localhost:${PORT}/api/floorplans/:id`);
      console.log(`  POST   http://localhost:${PORT}/api/floorplans/:id/fork`);
      console.log(`  POST   http://localhost:${PORT}/api/rate`);
      console.log(`  GET    http://localhost:${PORT}/api/rate/:floorplanId`);
      console.log(`  GET    http://localhost:${PORT}/api/gallery`);
      console.log(`  GET    http://localhost:${PORT}/api/templates`);
      console.log(`  GET    http://localhost:${PORT}/health`);
      console.log('');
    });

    // ── Graceful shutdown ───────────────────────────────────────────────────
    function shutdown(signal: string) {
      return () => {
        console.log(`\n🛑 ${signal} received — shutting down gracefully...`);
        server.close(() => {
          console.log('✅ HTTP server closed');
          process.exit(0);
        });

        // Force exit after 10 seconds
        setTimeout(() => {
          console.error('💀 Forced shutdown after timeout');
          process.exit(1);
        }, 10_000).unref();
      };
    }

    process.on('SIGTERM', shutdown('SIGTERM'));
    process.on('SIGINT', shutdown('SIGINT'));

    process.on('uncaughtException', (err) => {
      console.error('💀 Uncaught Exception:', err);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason) => {
      console.error('💀 Unhandled Rejection:', reason);
      process.exit(1);
    });

  } catch (err) {
    console.error('💀 Fatal startup error:', err);
    process.exit(1);
  }
}

bootstrap();
