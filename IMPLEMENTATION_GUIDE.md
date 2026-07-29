# SLUGHUB Frontend Redesign - Complete Implementation Guide

## ✅ Completed Components

### 1. Material UI Theme (`lib/theme/index.ts`)
- SLUGHUB brand colors implemented
- Typography system configured
- Component overrides applied
- Responsive breakpoints set

### 2. Layout System
- **DashboardLayout** (`components/layouts/dashboard-layout.tsx`): Responsive container with sidebar + topbar
- **Sidebar** (`components/layouts/Sidebar.tsx`): Desktop (permanent), Tablet (mini), Mobile (drawer)
- **Topbar** (`components/layouts/Topbar.tsx`): AppBar with notifications and profile menu

### 3. Dashboard Components
- **StatCard** (`components/dashboard/StatCard.tsx`): KPI cards with icons, values, trends
- **ActivityCard** (`components/dashboard/ActivityCard.tsx`): Activity feed with status chips
- **Dashboard Page** (`app/dashboard/page.tsx`): Fully redesigned with responsive grid

### 4. Providers Setup
- Material UI ThemeProvider integrated
- CssBaseline added for consistent styling

## 🔄 Pattern for Remaining Pages

### Page Structure Template

```typescript
// app/[section]/page.tsx
"use client";

import { Box, Container, Grid, Typography, Button, Stack } from "@mui/material";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/layouts/PageHeader";

export default function Page() {
  const [filters, setFilters] = useState({});
  
  // Replace with actual API call
  const { data, isLoading, error } = useQuery({
    queryKey: ['resource'],
    queryFn: async () => {
      const res = await fetch('/api/resource');
      return res.json();
    },
  });

  return (
    <Box sx={{ pb: 4 }}>
      <Container maxWidth="xl">
        {/* Page Header */}
        <PageHeader
          title="Page Title"
          description="Page description"
          action={<Button variant="contained">Action</Button>}
        />

        {/* Content Grid */}
        <Grid container spacing={3}>
          {/* Add content here */}
        </Grid>
      </Container>
    </Box>
  );
}
```

## 📋 Pages to Update (Priority Order)

### Priority 1: Administration Pages
These pages display tables/lists and need DataGrid integration.

Pages:
- [ ] `/administration/users`
- [ ] `/administration/roles`
- [ ] `/administration/permissions`
- [ ] `/administration/faculties`
- [ ] `/administration/departments`
- [ ] `/administration/programmes`
- [ ] `/administration/sessions`
- [ ] `/administration/semesters`
- [ ] `/administration/grading`
- [ ] `/administration/audit-logs`

**Pattern**: Use MUI DataGrid with sorting, filtering, pagination

### Priority 2: Authentication Pages
- [ ] `/login` - Form + branding
- [ ] `/forgot-password` - Form + email input
- [ ] `/reset-password` - Password reset form
- [ ] Register (if available)

**Pattern**: Centered card with form fields, Material UI components

### Priority 3: HOD Pages
- [ ] `/hod` - Dashboard variant
- [ ] `/hod/courses` - Table/list
- [ ] `/hod/allocations` - Table with actions
- [ ] `/hod/results` - Review interface
- [ ] `/hod/complaints` - List with status
- [ ] `/hod/reports` - Charts/analytics
- [ ] `/hod/performance` - Analytics dashboard

**Pattern**: DashboardLayout + specific components

### Priority 4: User Pages
- [ ] `/profile` - User info + edit form
- [ ] `/settings` - Settings form
- [ ] `/reports` - Reports interface
- [ ] `/notifications` - Notifications list
- [ ] `/results` - Results display

## 🎯 Component Creation Checklist

For each page, create reusable components:

### Table Component Template
```typescript
// components/tables/ResourceTable.tsx
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Box } from '@mui/material';

interface ResourceTableProps {
  rows: any[];
  loading?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function ResourceTable({ rows, loading, onEdit, onDelete }: ResourceTableProps) {
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 100 },
    { field: 'name', headerName: 'Name', width: 200, flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => onEdit?.(params.row.id)}>Edit</Button>
          <Button size="small" color="error" onClick={() => onDelete?.(params.row.id)}>Delete</Button>
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ height: 400, width: '100%' }}>
      <DataGrid rows={rows} columns={columns} loading={loading} />
    </Box>
  );
}
```

### Form Component Template
```typescript
// components/forms/ResourceForm.tsx
import { Box, TextField, Button, Stack } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

interface ResourceFormProps {
  onSubmit: (data: any) => Promise<void>;
  initialData?: any;
}

export function ResourceForm({ onSubmit, initialData }: ResourceFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData,
  });

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 600 }}>
      <Stack spacing={2}>
        <TextField
          label="Name"
          {...register('name')}
          error={!!errors.name}
          helperText={errors.name?.message}
          fullWidth
        />
        <Button type="submit" variant="contained">
          Submit
        </Button>
      </Stack>
    </Box>
  );
}
```

## 🎨 Styling Guidelines

### Spacing
- xs: 8px
- sm: 12px
- md: 16px
- lg: 24px
- xl: 32px

### Colors in SX
- Primary: `color="primary.main"` or `bgcolor="primary.light"`
- Secondary: `color="secondary.main"`
- Text: `color="text.primary"` or `color="text.secondary"`
- Borders: `borderColor="divider"`

### Responsive Patterns
```typescript
sx={{
  display: { xs: 'block', md: 'flex' },
  px: { xs: 2, sm: 3, md: 4 },
  py: { xs: 2, sm: 3, md: 4 },
}}
```

### Card Pattern
```typescript
<Card>
  <CardHeader title="Title" />
  <CardContent>
    {/* Content here */}
  </CardContent>
</Card>
```

## 🚀 Quick Implementation Steps

1. **Create new component file** in `components/[section]/ComponentName.tsx`
2. **Use Material UI imports**:
   ```typescript
   import { Box, Card, Button, TextField, ... } from '@mui/material';
   import { Icon as IconName } from '@mui/icons-material';
   ```
3. **Use theme colors via theme**:
   ```typescript
   sx={{ color: 'primary.main', bgcolor: 'background.paper' }}
   ```
4. **Test responsive**: Check xs, sm, md, lg breakpoints
5. **Ensure accessibility**: Use proper ARIA labels, keyboard nav

## 📱 Responsive Breakpoints

| Breakpoint | Width | Device |
|-----------|-------|--------|
| xs | 0px | Mobile |
| sm | 600px | Tablet (small) |
| md | 900px | Tablet (large) |
| lg | 1200px | Desktop |
| xl | 1536px | Wide desktop |

## 🎯 Next Steps

1. **Install DataGrid** (if not already): `npm install @mui/x-data-grid`
2. **Create PageHeader component** for consistent headers
3. **Update authentication pages** (login, forgot-password)
4. **Update administration pages** with DataGrid tables
5. **Create form components** for create/edit operations
6. **Update HOD pages** with specialized layouts
7. **Test on all breakpoints**
8. **Add loading and empty states**
9. **Implement animations** (slide, fade, grow)
10. **Final accessibility audit**

## 📝 Component Checklist

- [x] Theme
- [x] Layout (Sidebar, Topbar, DashboardLayout)
- [x] Dashboard (StatCard, ActivityCard)
- [ ] PageHeader component
- [ ] Tables with DataGrid
- [ ] Forms with validation
- [ ] Modals/Dialogs
- [ ] Loading states (Skeleton, CircularProgress)
- [ ] Empty states
- [ ] Error boundaries
- [ ] Authentication UI
- [ ] HOD-specific components
- [ ] Admin-specific components

## 🔧 Common Utilities

### useWindowSize Hook
```typescript
import { useEffect, useState } from 'react';

export function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}
```

### Loading Skeleton
```typescript
import { Skeleton, Card } from '@mui/material';

export function CardSkeleton() {
  return (
    <Card>
      <Skeleton variant="rectangular" height={200} />
    </Card>
  );
}
```

## 🎬 Start Here

1. Create `PageHeader` component for consistent page titles
2. Update `/login` page with Material UI form
3. Update `/dashboard` (already done!)
4. Update first administration page with DataGrid
5. Iterate on the pattern

All pages will follow the same Material UI + responsive patterns.
