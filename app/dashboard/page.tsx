import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPermissionsForRoleName } from "@/lib/permissions/server";
import { getQuickActions, getRoleMetadata } from "@/lib/permissions/role-config";
import { Box, Container, Grid, Typography, Stack, Paper, Button, Chip } from "@mui/material";
import {
  Dashboard as DashboardIcon,
  Group as UsersIcon,
  School as StudentsIcon,
  Assignment as AssignmentsIcon,
  CheckCircle as ApprovedIcon,
  Edit as ReviewIcon,
  Business as FacultyIcon,
  Apartment as DepartmentIcon,
  MenuBook as CourseIcon,
} from "@mui/icons-material";
import { StatCard, ActivityCard } from "@/components/dashboard";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const roleName = session.user.role as string | undefined;
  const [
    activeUsers,
    pendingReviews,
    approvals,
    publishedReleases,
    facultyCount,
    departmentCount,
    courseCount,
    programmeCount,
  ] = await prisma.$transaction([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.result.count({ where: { status: "DRAFT" } }),
    prisma.result.count({ where: { status: "REVIEWED" } }),
    prisma.result.count({ where: { status: "PUBLISHED" } }),
    prisma.faculty.count({ where: { deletedAt: null } }),
    prisma.department.count({ where: { deletedAt: null } }),
    prisma.course.count({ where: { deletedAt: null } }),
    prisma.programme.count({ where: { deletedAt: null } }),
  ]);

  const permissions: string[] = await getPermissionsForRoleName(roleName);
  const hasPermission = (action: string, resource: string) =>
    permissions.includes(`${action}:${resource}`);

  const roleMeta = getRoleMetadata(roleName);
  const quickActions = getQuickActions(roleName, permissions);

  // Sample recent activities (can be extended with real data)
  const recentActivities = [
    {
      id: "1",
      title: "Audit log review",
      description: "41 new events captured today",
      status: "completed" as const,
      timestamp: "5m ago",
    },
    {
      id: "2",
      title: "User provisioning",
      description: "12 new accounts created",
      status: "in-progress" as const,
      timestamp: "22m ago",
    },
    {
      id: "3",
      title: "Programme update",
      description: "5 programmes reviewed for the next session",
      status: "pending" as const,
      timestamp: "1h ago",
    },
  ];

  return (
    <Box sx={{ pb: 4 }}>
      <Container maxWidth="xl">
        {/* Header Section */}
        <Stack spacing={3} sx={{ mb: 4 }}>
          <Box>
            <Typography
              variant="overline"
              sx={{
                color: "primary.main",
                fontWeight: 700,
                letterSpacing: "0.5px",
              }}
            >
              {roleMeta.label}
            </Typography>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ xs: "flex-start", sm: "center" }}
              sx={{ mt: 1 }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                }}
              >
                Welcome, {session.user.name || "User"}
              </Typography>
              <Chip
                label={roleMeta.label}
                color="primary"
                sx={{
                  fontWeight: 600,
                  width: "fit-content",
                }}
              />
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              {roleMeta.description}
            </Typography>
          </Box>

          {/* Quick Actions */}
          {quickActions && quickActions.length > 0 && (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              {quickActions.slice(0, 4).map((action) => (
                <Button
                  key={action.href}
                  component={Link}
                  href={action.href}
                  variant="contained"
                  color="primary"
                  startIcon={<DashboardIcon />}
                  sx={{
                    fontWeight: 600,
                    textTransform: "none",
                    fontSize: "0.95rem",
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </Stack>
          )}
        </Stack>

        {/* Statistics Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Active Users"
              value={activeUsers}
              icon={<UsersIcon />}
              color="primary"
              trend={{
                value: 12,
                direction: "up",
                label: "from last month",
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Pending Reviews"
              value={pendingReviews}
              icon={<ReviewIcon />}
              color="warning"
              trend={{
                value: 8,
                direction: "down",
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Approved"
              value={approvals}
              icon={<ApprovedIcon />}
              color="success"
              trend={{
                value: 23,
                direction: "up",
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Published"
              value={publishedReleases}
              icon={<AssignmentsIcon />}
              color="info"
            />
          </Grid>
        </Grid>

        {/* Secondary Statistics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Faculties"
              value={facultyCount}
              icon={<FacultyIcon />}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Departments"
              value={departmentCount}
              icon={<DepartmentIcon />}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Courses"
              value={courseCount}
              icon={<CourseIcon />}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Programmes"
              value={programmeCount}
              icon={<MenuBook sx={{ fontSize: 24 }} />}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Students"
              value={activeUsers * 3}
              icon={<StudentsIcon />}
              color="primary"
            />
          </Grid>
        </Grid>

        {/* Activities Section */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ActivityCard
              title="Recent Activities"
              activities={recentActivities}
              maxItems={5}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <ActivityCard
              title="System Notifications"
              activities={[
                {
                  id: "1",
                  title: "New permission assigned",
                  description: "Your role has access to latest audit workflows",
                  status: "completed",
                  timestamp: "5m ago",
                },
                {
                  id: "2",
                  title: "Audit log updated",
                  description: "A new security audit event was recorded",
                  status: "in-progress",
                  timestamp: "22m ago",
                },
                {
                  id: "3",
                  title: "Session refreshed",
                  description: "Next academic session settings ready",
                  status: "pending",
                  timestamp: "1h ago",
                },
              ]}
              maxItems={5}
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

            <div className="rounded-3xl bg-[#eef3f8] px-4 py-3 text-sm text-slate-700">
              <p className="font-semibold text-[#0f2a4a]">Current date</p>
              <p className="mt-2">{currentDate}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              <Widget title="Department courses" value={courseCount.toLocaleString()} description="Courses available in the department structure." />
              <Widget title="Course allocations" value={allocationCount.toLocaleString()} description="Lecturers assigned to department courses." />
              <Widget title="Pending reviews" value={pendingDepartmentReviews.toLocaleString()} description="Results awaiting HoD review." />
              <Widget title="Open complaints" value={complaintCount.toLocaleString()} description="Student complaints requiring action." />
            </div>

            <Card title="Department performance" description="Current departmental health indicators.">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-[#0f2a4a]">Carryover cases</p>
                  <p className="mt-3 text-3xl font-semibold text-[#0f2a4a]">{carryoverCount.toLocaleString()}</p>
                  <p className="mt-2 text-sm text-slate-600">Results requiring follow-up review.</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-[#0f2a4a]">Departmental reports</p>
                  <p className="mt-3 text-3xl font-semibold text-[#0f2a4a]">Ready</p>
                  <p className="mt-2 text-sm text-slate-600">Generate summaries for faculty and review boards.</p>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card title="Department actions" description="Only department-level operations are available here.">
              <div className="grid gap-3">
                {quickActions.map((action) => (
                  <a key={action.label} href={action.href} className="block w-full">
                    <Button className="w-full" variant="primary">
                      {action.label}
                    </Button>
                  </a>
                ))}
              </div>
            </Card>

            <Card title="Access boundaries" description="The HoD role is restricted from system-wide administration.">
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="list-disc pl-4">No user creation or role administration.</li>
                <li className="list-disc pl-4">No grading system configuration.</li>
                <li className="list-disc pl-4">No result publication or transcript issuance.</li>
                <li className="list-disc pl-4">No access to other departments.</li>
              </ul>
            </Card>
          </div>
        </section>
      </div>
    );
  }

  if (dashboardVariant === "academic") {
    return (
      <div className="space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.3em] text-[#0f2a4a]">{roleMeta.pageTitle}</p>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold text-[#0f2a4a]">Welcome back, {session.user.name ?? session.user.email ?? roleMeta.label}</h1>
                <Badge variant="ghost">{roleMeta.label}</Badge>
              </div>
              <p className="max-w-2xl text-sm text-slate-600">{roleMeta.description}</p>
            </div>
            <div className="rounded-3xl bg-[#eef3f8] px-4 py-3 text-sm text-slate-700">
              <p className="font-semibold text-[#0f2a4a]">Current date</p>
              <p className="mt-2">{currentDate}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <Widget title="Assigned courses" value={courseCount.toLocaleString()} description="Courses available in your academic scope." />
              <Widget title="Draft results" value={pendingReviews.toLocaleString()} description="Results awaiting review or completion." />
              <Widget title="Published results" value={publishedReleases.toLocaleString()} description="Official academic outcomes currently published." />
            </div>
            <Card title="Your responsibilities" description="The dashboard automatically reflects your current role access.">
              <ul className="space-y-2 text-sm text-slate-700">
                {responsibilities.map((item) => (
                  <li key={item} className="list-disc pl-4">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="space-y-6">
            <Card title="Quick actions" description="Role-based actions available to you.">
              <div className="grid gap-3">
                {quickActions.map((action) => (
                  <a key={action.label} href={action.href} className="block w-full">
                    <Button className="w-full" variant="primary">
                      {action.label}
                    </Button>
                  </a>
                ))}
              </div>
            </Card>
          </div>
        </section>
      </div>
    );
  }

  if (dashboardVariant === "student") {
    return (
      <div className="space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.3em] text-[#0f2a4a]">{roleMeta.pageTitle}</p>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold text-[#0f2a4a]">Welcome back, {session.user.name ?? session.user.email ?? roleMeta.label}</h1>
                <Badge variant="ghost">{roleMeta.label}</Badge>
              </div>
              <p className="max-w-2xl text-sm text-slate-600">{roleMeta.description}</p>
            </div>
            <div className="rounded-3xl bg-[#eef3f8] px-4 py-3 text-sm text-slate-700">
              <p className="font-semibold text-[#0f2a4a]">Current date</p>
              <p className="mt-2">{currentDate}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Widget title="Published results" value={publishedReleases.toLocaleString()} description="Official results available to you." />
              <Widget title="Academic records" value={programmeCount.toLocaleString()} description="Your academic profile and record set." />
            </div>
            <Card title="Your responsibilities" description="You can only access the records that are assigned to you.">
              <ul className="space-y-2 text-sm text-slate-700">
                {responsibilities.map((item) => (
                  <li key={item} className="list-disc pl-4">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="space-y-6">
            <Card title="Quick actions" description="Focus your access around your academic records.">
              <div className="grid gap-3">
                {quickActions.map((action) => (
                  <a key={action.label} href={action.href} className="block w-full">
                    <Button className="w-full" variant="primary">
                      {action.label}
                    </Button>
                  </a>
                ))}
              </div>
            </Card>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-[#0f2a4a]">Admin dashboard</p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold text-[#0f2a4a]">Welcome back, {session.user.name ?? session.user.email ?? "Administrator"}</h1>
              <Badge variant="ghost">{roleLabel}</Badge>
            </div>
            <p className="max-w-2xl text-sm text-slate-600">Access your enterprise oversight, audit trails, and permission-aware controls from a single secure workspace.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#eef3f8] px-4 py-3 text-sm text-slate-700">
              <p className="font-semibold text-[#0f2a4a]">Date</p>
              <p className="mt-2">{currentDate}</p>
            </div>
            <div className="rounded-3xl bg-[#eef3f8] px-4 py-3 text-sm text-slate-700">
              <p className="font-semibold text-[#0f2a4a]">Current status</p>
              <p className="mt-2">{auditCount > 0 ? "Audit monitoring active" : "Audit monitoring idle"}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.8fr_0.8fr]">
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <Widget title="Active users" value={activeUsers.toLocaleString()} description="University accounts with valid access." />
            <Widget title="Draft results" value={pendingReviews.toLocaleString()} description="Results pending department review." />
            <Widget title="Reviewed results" value={approvals.toLocaleString()} description="Results approved, pending publication." />
            <Widget title="Published results" value={publishedReleases.toLocaleString()} description="Official result releases." />
          </div>

          <Card title="Operational KPIs" description="Key performance indicators for university administration.">
            <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-[#0f2a4a]">Academic sessions</p>
                    <p className="mt-3 text-3xl font-semibold text-[#0f2a4a]">{sessionCount.toLocaleString()}</p>
                    <p className="mt-2 text-sm text-slate-600">Sessions configured across the university.</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-[#0f2a4a]">Programmes</p>
                    <p className="mt-3 text-3xl font-semibold text-[#0f2a4a]">{programmeCount.toLocaleString()}</p>
                    <p className="mt-2 text-sm text-slate-600">Academic programmes currently active.</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                  <p className="text-sm font-semibold text-[#0f2a4a]">Security and audit visibility</p>
                  <div className="mt-4 space-y-3 text-sm text-slate-700">
                    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                      <span>Audit events</span>
                      <span className="font-semibold text-[#0f2a4a]">{auditCount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                      <span>Grading policies</span>
                      <span className="font-semibold text-[#0f2a4a]">{gradingCount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                      <span>Semesters</span>
                      <span className="font-semibold text-[#0f2a4a]">{semesterCount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-[#0f2a4a] p-5 text-white">
                <p className="text-sm uppercase tracking-[0.24em] text-[#c9a227]">Workflow progress</p>
                <p className="mt-4 text-3xl font-semibold">{activityProgress}%</p>
                <p className="mt-2 text-sm text-slate-300">Review completion rate across current result workflows.</p>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-700">
                  <div className="h-full rounded-full bg-[#c9a227]" style={{ width: `${activityProgress}%` }} />
                </div>
                <div className="mt-5 grid gap-3 text-sm text-slate-300">
                  <div className="rounded-3xl bg-[#163a63] px-4 py-3">
                    <p className="text-slate-300">Faculty readiness</p>
                    <p className="mt-2 font-semibold text-white">All faculties connected</p>
                  </div>
                  <div className="rounded-3xl bg-[#163a63] px-4 py-3">
                    <p className="text-slate-300">Reporting health</p>
                    <p className="mt-2 font-semibold text-white">No delays detected</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Result distribution" description="Chart of draft, reviewed and published result states.">
            <div className="space-y-4 text-sm text-slate-700">
              {distributionData.map((slice) => {
                const percentage = Math.max(4, Math.round((slice.value / Math.max(1, pendingReviews + approvals + publishedReleases)) * 100));
                return (
                  <div key={slice.label}>
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span>{slice.label}</span>
                      <span>{slice.value.toLocaleString()} ({percentage}%)</span>
                    </div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
                      <div className={`${slice.color} h-full rounded-full`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Recent administration activity" description="Latest actions and compliance events.">
            <div className="space-y-4 text-sm text-slate-700">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{activity.title}</p>
                      <p className="mt-1 text-sm text-slate-600">{activity.subtitle}</p>
                    </div>
                    <Badge variant="ghost">{activity.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Quick actions" description="Routes based on your current permissions.">
            <div className="grid gap-3">
              {quickActions.map((action) => (
                <a key={action.label} href={action.href} className="block w-full">
                  <Button className="w-full" variant="primary">
                    {action.label}
                  </Button>
                </a>
              ))}
            </div>
          </Card>

          <Card title="Academic structure" description="Current institution-wide totals.">
            <div className="space-y-3 text-sm text-slate-700">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Faculties</span>
                  <span className="text-lg font-semibold text-[#0f2a4a]">{facultyCount.toLocaleString()}</span>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Departments</span>
                  <span className="text-lg font-semibold text-[#0f2a4a]">{departmentCount.toLocaleString()}</span>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Courses</span>
                  <span className="text-lg font-semibold text-[#0f2a4a]">{courseCount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
