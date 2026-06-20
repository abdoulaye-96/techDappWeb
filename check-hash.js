const bcrypt = require('./middleware/node_modules/bcryptjs');

async function check() {
  const hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
  const r1 = await bcrypt.compare('admin123', hash);
  const r2 = await bcrypt.compare('admin', hash);
  const r3 = await bcrypt.compare('password', hash);
  console.log('admin123:', r1);
  console.log('admin:   ', r2);
  console.log('password:', r3);

  // Generate a new hash for admin123
  const newHash = await bcrypt.hash('admin123', 10);
  console.log('\nNew hash for admin123:', newHash);
}
check();
