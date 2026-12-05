const bcrypt = require('bcryptjs');
const { getAdminUsers, saveAdminUsers } = require('./dataStore');

const seedDefaultAdmin = async () => {
  const admins = await getAdminUsers();

  if (admins.length === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const defaultAdmin = {
      id: 'admin-' + Date.now(),
      username: 'superadmin',
      email: 'admin@wardrobe.local',
      password: hashedPassword,
      role: 'superadmin',
      createdAt: new Date().toISOString()
    };
    admins.push(defaultAdmin);
    await saveAdminUsers(admins);
    console.log('Default super admin created: username=superadmin, password=admin123');
  }
};

module.exports = { seedDefaultAdmin };
