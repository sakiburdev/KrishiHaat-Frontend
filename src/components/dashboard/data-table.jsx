"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const rowKey = (row, index) => row?._id ?? row?.id ?? index;

export function DataTable({ columns, rows = [], className }) {
  return (
    <div className={className}>
      <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn(
                    "px-4 first:pl-5 last:pr-5",
                    column.className,
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow
                key={rowKey(row, index)}
                className="align-top"
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={cn(
                      "px-4 py-4 first:pl-5 last:pr-5",
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-4 md:hidden">
        {rows.map((row, index) => (
          <div
            key={rowKey(row, index)}
            className="rounded-2xl border bg-card p-4 shadow-sm"
          >
            {columns.map((column) =>
              column.mobile === "title" ? (
                <div key={column.key} className="mb-3">
                  {column.cell(row)}
                </div>
              ) : (
                <div
                  key={column.key}
                  className="flex items-start justify-between gap-3 border-t py-2.5 text-sm first:border-t-0"
                >
                  <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {column.header}
                  </span>
                  <div className="min-w-0 text-right">
                    {column.cell(row)}
                  </div>
                </div>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
