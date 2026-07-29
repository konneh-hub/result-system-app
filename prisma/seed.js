const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: 'UNIVERSITY_ADMIN' },
    update: { description: 'System administrator' },
    create: { name: 'UNIVERSITY_ADMIN', description: 'System administrator' },
  });

  const adminPermissions = [
    { action: 'read', resource: 'dashboard' },
    { action: 'read', resource: 'users' },
    { action: 'create', resource: 'users' },
    { action: 'update', resource: 'users' },
    { action: 'delete', resource: 'users' },
    { action: 'read', resource: 'roles' },
    { action: 'create', resource: 'roles' },
    { action: 'update', resource: 'roles' },
    { action: 'delete', resource: 'roles' },
    { action: 'read', resource: 'permissions' },
    { action: 'create', resource: 'permissions' },
    { action: 'update', resource: 'permissions' },
    { action: 'delete', resource: 'permissions' },
    { action: 'read', resource: 'faculties' },
    { action: 'create', resource: 'faculties' },
    { action: 'update', resource: 'faculties' },
    { action: 'delete', resource: 'faculties' },
    { action: 'read', resource: 'departments' },
    { action: 'create', resource: 'departments' },
    { action: 'update', resource: 'departments' },
    { action: 'delete', resource: 'departments' },
    { action: 'read', resource: 'programmes' },
    { action: 'create', resource: 'programmes' },
    { action: 'update', resource: 'programmes' },
    { action: 'delete', resource: 'programmes' },
    { action: 'read', resource: 'courses' },
    { action: 'create', resource: 'courses' },
    { action: 'update', resource: 'courses' },
    { action: 'delete', resource: 'courses' },
    { action: 'read', resource: 'sessions' },
    { action: 'create', resource: 'sessions' },
    { action: 'update', resource: 'sessions' },
    { action: 'delete', resource: 'sessions' },
    { action: 'read', resource: 'semesters' },
    { action: 'create', resource: 'semesters' },
    { action: 'update', resource: 'semesters' },
    { action: 'delete', resource: 'semesters' },
    { action: 'read', resource: 'grading' },
    { action: 'create', resource: 'grading' },
    { action: 'update', resource: 'grading' },
    { action: 'delete', resource: 'grading' },
    { action: 'read', resource: 'academicCalendars' },
    { action: 'create', resource: 'academicCalendars' },
    { action: 'update', resource: 'academicCalendars' },
    { action: 'delete', resource: 'academicCalendars' },
    { action: 'read', resource: 'notifications' },
    { action: 'create', resource: 'notifications' },
    { action: 'update', resource: 'notifications' },
    { action: 'delete', resource: 'notifications' },
    { action: 'read', resource: 'auditLogs' },
    { action: 'read', resource: 'settings' },
    { action: 'update', resource: 'settings' },
    { action: 'read', resource: 'reports' },
    { action: 'read', resource: 'backups' },
    { action: 'create', resource: 'backups' },
  ];

  const permissions = await Promise.all(
    adminPermissions.map(async (permission) =>
      prisma.permission.upsert({
        where: { action_resource: { action: permission.action, resource: permission.resource } },
        update: {},
        create: { action: permission.action, resource: permission.resource },
      }),
    ),
  );

  await Promise.all(
    permissions.map(async (permission) =>
      prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permission.id } },
        update: {},
        create: { roleId: adminRole.id, permissionId: permission.id },
      }),
    ),
  );

  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'Password123!';
  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: { roleId: adminRole.id, password: hashed },
    create: {
      email,
      name: 'Administrator',
      password: hashed,
      roleId: adminRole.id,
      emailVerified: new Date(),
    },
  });

  console.log('Seeded role and user:', { role: adminRole.name, user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
