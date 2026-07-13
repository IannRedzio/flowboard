process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.DATABASE_URL =
  'postgresql://flowboard_local_user:flowboard_local_password@localhost:5432/flowboard_test';
process.env.WEB_ORIGIN = 'http://localhost:3000';
