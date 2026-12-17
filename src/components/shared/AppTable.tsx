import type { ReactNode } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'

export interface AppTableColumn<T> {
  key: string
  label: ReactNode
  render: (row: T) => ReactNode
}

interface AppTableProps<T> {
  columns: AppTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  className?: string
  containerClassName?: string
}

export function AppTable<T>({
  columns,
  rows,
  rowKey,
  className,
  containerClassName,
}: AppTableProps<T>) {
  return (
    <div className={containerClassName}>
      <Table className={className}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key} scope="col">
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={rowKey(row)}>
              {columns.map((column) => (
                <TableCell className="whitespace-normal" key={column.key}>
                  {column.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
