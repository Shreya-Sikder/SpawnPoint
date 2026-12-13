import 'dotenv/config';

const env = process.env;

export const config = {
  port: Number(env.PORT || 4000),
  clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
  db: {
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER || 'spawnpoint',
    // ?? (not ||) so an empty DB_PASSWORD= stays empty, which is XAMPP's default for root.
    password: env.DB_PASSWORD ?? 'spawnpoint',
    database: env.DB_NAME || 'spawnpoint',
  },
  jwtSecret: env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
  googleClientId: env.GOOGLE_CLIENT_ID || '',
  devLogin: env.DEV_LOGIN === 'true',
  postTtlMinutes: Number(env.POST_TTL_MINUTES || 120),
};

if (!env.JWT_SECRET) {
  console.warn('[config] JWT_SECRET is not set. Using an insecure development secret.');
}
