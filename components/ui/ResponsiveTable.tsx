"use client";

import React from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TableSortLabel,
  Stack,
  Card,
  CardContent,
  Typography,
  useTheme,
  useMediaQuery,
  Chip,
} from "@mui/material";

export interface TableColumn {
  id: string;
  label: string;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  width?: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface TableRow {
  id: string | number;
  [key: string]: any;
}

interface ResponsiveTableProps {
  columns: TableColumn[];
  rows: TableRow[];
  onRowClick?: (row: TableRow) => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (column: string) => void;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  className?: string;
}

export function ResponsiveTable({
  columns,
  rows,
  onRowClick,
  sortBy,
  sortOrder = "asc",
  onSort,
  pagination,
  className,
}: ResponsiveTableProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Mobile view - Cards
  if (isMobile) {
    return (
      <Stack spacing={2} className={className}>
        {rows.map((row) => (
          <Card
            key={row.id}
            onClick={() => onRowClick?.(row)}
            sx={{
              cursor: onRowClick ? "pointer" : "default",
              transition: "all 0.3s ease",
              "&:hover": onRowClick ? {
                transform: "translateY(-4px)",
                boxShadow: 3,
              } : {},
            }}
          >
            <CardContent>
              <Stack spacing={1.5}>
                {columns.map((column) => (
                  <Box key={column.id}>
                    <Typography variant="caption" color="text.secondary">
                      {column.label}
                    </Typography>
                    <Typography variant="body2">
                      {column.render
                        ? column.render(row[column.id], row)
                        : row[column.id]}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        ))}

        {pagination && (
          <TablePagination
            component="div"
            count={pagination.total}
            page={pagination.page}
            onPageChange={(_, newPage) => pagination.onPageChange(newPage)}
            rowsPerPage={pagination.pageSize}
            onRowsPerPageChange={(e) =>
              pagination.onPageSizeChange(parseInt(e.target.value))
            }
            rowsPerPageOptions={[10, 25, 50]}
          />
        )}
      </Stack>
    );
  }

  // Desktop view - Table
  return (
    <TableContainer component={Paper} className={className}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: "primary.light" }}>
            {columns.map((column) => (
              <TableCell
                key={column.id}
                align={column.align || "left"}
                width={column.width}
                sx={{
                  fontWeight: 600,
                  color: "primary.main",
                  fontSize: "0.875rem",
                }}
              >
                {column.sortable && onSort ? (
                  <TableSortLabel
                    active={sortBy === column.id}
                    direction={sortOrder}
                    onClick={() => onSort(column.id)}
                  >
                    {column.label}
                  </TableSortLabel>
                ) : (
                  column.label
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              onClick={() => onRowClick?.(row)}
              sx={{
                cursor: onRowClick ? "pointer" : "default",
                transition: "background-color 0.2s ease",
                "&:hover": {
                  bgcolor: "action.hover",
                },
                "&:last-child td, &:last-child th": {
                  border: 0,
                },
              }}
            >
              {columns.map((column) => (
                <TableCell
                  key={`${row.id}-${column.id}`}
                  align={column.align || "left"}
                >
                  {column.render
                    ? column.render(row[column.id], row)
                    : row[column.id]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination && (
        <TablePagination
          component="div"
          count={pagination.total}
          page={pagination.page}
          onPageChange={(_, newPage) => pagination.onPageChange(newPage)}
          rowsPerPage={pagination.pageSize}
          onRowsPerPageChange={(e) =>
            pagination.onPageSizeChange(parseInt(e.target.value))
          }
          rowsPerPageOptions={[10, 25, 50]}
        />
      )}
    </TableContainer>
  );
}

export default ResponsiveTable;
