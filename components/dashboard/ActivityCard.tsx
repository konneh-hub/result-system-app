import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  Typography,
  Chip,
  Stack,
  Box,
} from '@mui/material';

interface Activity {
  id: string;
  title: string;
  description?: string;
  status?: 'pending' | 'in-progress' | 'completed' | 'warning';
  timestamp?: string;
  icon?: React.ReactNode;
}

interface ActivityCardProps {
  title: string;
  activities: Activity[];
  maxItems?: number;
}

const statusColors = {
  pending: { bg: '#FFF3E0', color: 'warning.main' },
  'in-progress': { bg: '#E3F2FD', color: 'info.main' },
  completed: { bg: '#E8F5E9', color: 'success.main' },
  warning: { bg: '#FFEBEE', color: 'error.main' },
};

export function ActivityCard({
  title,
  activities,
  maxItems = 5,
}: ActivityCardProps) {
  return (
    <Card>
      <CardHeader
        title={title}
        titleTypographyProps={{ variant: 'h6', sx: { fontWeight: 700 } }}
      />
      <CardContent sx={{ p: 0 }}>
        <List disablePadding>
          {activities.slice(0, maxItems).map((activity, idx) => (
            <React.Fragment key={activity.id}>
              <ListItem sx={{ py: 2, px: 3 }}>
                <Stack sx={{ width: '100%' }} spacing={0.5}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                  >
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        {activity.icon && (
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {activity.icon}
                          </Box>
                        )}
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {activity.title}
                        </Typography>
                      </Stack>
                      {activity.description && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ mt: 0.5, display: 'block' }}
                        >
                          {activity.description}
                        </Typography>
                      )}
                    </Box>
                    {activity.status && (
                      <Chip
                        label={activity.status.charAt(0).toUpperCase() + activity.status.slice(1).replace('-', ' ')}
                        size="small"
                        sx={{
                          ml: 1,
                          bgcolor: statusColors[activity.status as keyof typeof statusColors]?.bg,
                          color: statusColors[activity.status as keyof typeof statusColors]?.color,
                          fontWeight: 500,
                        }}
                      />
                    )}
                  </Stack>
                  {activity.timestamp && (
                    <Typography variant="caption" color="text.secondary">
                      {activity.timestamp}
                    </Typography>
                  )}
                </Stack>
              </ListItem>
              {idx < Math.min(activities.length - 1, maxItems - 1) && (
                <Box sx={{ px: 3, borderBottom: '1px solid', borderColor: 'divider' }} />
              )}
            </React.Fragment>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default ActivityCard;
