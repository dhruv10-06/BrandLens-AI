import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ENV, isProd } from './config/env.js';
import { SeedService } from './services/seed.service.js';
import { Organisation } from './models/Organisation.js';

const app = createApp();

async function startServer() {
  try {
    console.log('[BrandLens AI] Initializing backend services...');
    await connectDB();

    // Auto-seed sample workspace data only in non-production environments (or when explicitly opted in)
    const shouldAllowSeed = !isProd || process.env.ALLOW_DEMO_SEED === 'true';
    if (shouldAllowSeed) {
      const orgCount = await Organisation.countDocuments();
      if (orgCount === 0) {
        console.log('[BrandLens AI] Empty development database detected. Seeding sample workspace and brand guidelines...');
        try {
          await SeedService.seedDemoData();
        } catch (seedErr: any) {
          console.warn('[BrandLens AI] Automatic sample seeding warning:', seedErr.message);
        }
      }
    }

    const server = app.listen(ENV.PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 BrandLens AI API Server running on port ${ENV.PORT}`);
      console.log(`🌐 Health endpoint: http://localhost:${ENV.PORT}/api/health`);
      console.log(`🎯 Frontend Origin: ${ENV.FRONTEND_URL}`);
      console.log(`🤖 Active AI Provider: ${ENV.AI_PROVIDER === 'groq' ? `Groq (${ENV.GROQ_MODEL || 'qwen/qwen3.8-27b'})` : `Google Gemini (${ENV.GEMINI_MODEL || 'gemini-3.8-flash'})`}`);
      console.log(`🔑 Provider Configured: ${Boolean(ENV.AI_PROVIDER === 'groq' ? ENV.GROQ_API_KEY : ENV.GEMINI_API_KEY)}`);
      console.log(`====================================================`);
    });

    // Graceful Shutdown
    const shutdown = async (signal: string) => {
      console.log(`\n[BrandLens AI] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[BrandLens AI] Server and database closed. Bye!');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err: any) {
    console.error('[BrandLens AI] Fatal initialization error:', err.message);
    process.exit(1);
  }
}

startServer();

