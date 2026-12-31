'use client';

import { CSSProperties } from 'react';
import { Cell, ColumnDef, RowData, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';

import { CARD_CLASS_NAME } from '@/shared/ui/design-system';
import { DataList, DataListProps } from '@/shared/ui/organisms/data-list';
import { cn } from '@/shared/utils/cn';

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Ширина колонки, як у grid-template-columns. */
    width?: string;
    /** Підпис перед значенням, коли таблиця вузька й рядок показано карткою. */
    label?: string;
  }
}

type DataTableProps<TData> = Omit<DataListProps, 'count'> & {
  label: string;
  /** Перша колонка головна: у картці вона стає заголовком. Колонка з id «actions» тримає кнопки рядка. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<TData, any>[];
  data: TData[];
  getRowClassName?: (item: TData) => string | undefined;
  /** У рядку одна кнопка: у картці вона стоїть посередині, а не поруч із заголовком. */
  hasSingleAction?: boolean;
};

const ACTIONS_COLUMN_ID = 'actions';

const ROW_CLASS_NAME =
  'grid items-center gap-x-2.5 gap-y-0.5 pr-3 pl-4 @min-[860px]:grid-cols-(--columns) @min-[860px]:gap-x-4 @min-[860px]:gap-y-0 @min-[860px]:pl-5';

const renderCell = <TData,>(cell: Cell<TData, unknown>) => flexRender(cell.column.columnDef.cell, cell.getContext());

/** Таблиця, яка на вузькому екрані складається в картки, тож її не треба гортати вбік. */
export function DataTable<TData>({
  label,
  columns,
  data,
  getRowClassName,
  hasSingleAction,
  ...listProps
}: DataTableProps<TData>) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  const headers = table.getFlatHeaders();
  const style = {
    '--columns': headers.map(header => header.column.columnDef.meta?.width ?? 'minmax(0,1fr)').join(' '),
  } as CSSProperties;

  return (
    <DataList count={data.length} {...listProps}>
      <div role="table" aria-label={label} style={style} className={cn(CARD_CLASS_NAME, 'overflow-hidden')}>
        <div role="rowgroup" className="hidden border-b border-white/10 @min-[860px]:block">
          <div role="row" className={cn(ROW_CLASS_NAME, 'min-h-10.5 text-sm text-zinc-400')}>
            {headers.map(header => (
              <span key={header.id} role="columnheader">
                {header.id === ACTIONS_COLUMN_ID ? (
                  <span className="sr-only">Дії</span>
                ) : (
                  flexRender(header.column.columnDef.header, header.getContext())
                )}
              </span>
            ))}
          </div>
        </div>

        <div role="rowgroup" className="divide-y divide-white/7">
          {table.getRowModel().rows.map(row => {
            const cells = row.getVisibleCells();
            const [main, ...rest] = cells.filter(cell => cell.column.id !== ACTIONS_COLUMN_ID);
            const actions = cells.find(cell => cell.column.id === ACTIONS_COLUMN_ID);

            return (
              <div
                key={row.id}
                role="row"
                className={cn(
                  ROW_CLASS_NAME,
                  'grid-cols-[minmax(0,1fr)_auto] py-2.5 leading-snug transition-colors @min-[860px]:min-h-13 @min-[860px]:py-1.25 @min-[860px]:hover:bg-white/3.5',
                  getRowClassName?.(row.original),
                )}>
                <div
                  role="cell"
                  className="min-w-0 text-[1.0625rem] font-semibold wrap-anywhere @min-[860px]:text-base [&_a]:whitespace-normal">
                  {renderCell(main)}
                </div>

                <div
                  className={cn(
                    'flex min-w-0 flex-wrap items-center gap-x-4 gap-y-0.5 @min-[860px]:contents',
                    !hasSingleAction && 'col-span-full',
                  )}>
                  {rest.map(cell => (
                    <div
                      key={cell.id}
                      role="cell"
                      className="min-w-0 wrap-anywhere @max-[860px]:has-data-wide-only:hidden [&_a]:whitespace-normal">
                      {cell.column.columnDef.meta?.label && (
                        <span className="mr-1.5 text-zinc-400 @min-[860px]:hidden">
                          {cell.column.columnDef.meta.label}
                        </span>
                      )}
                      {renderCell(cell)}
                    </div>
                  ))}
                </div>

                {actions && (
                  <div
                    role="cell"
                    className={cn(
                      'col-start-2 row-start-1 flex justify-end gap-1.5 @min-[860px]:col-auto @min-[860px]:row-auto',
                      hasSingleAction && 'row-span-2 self-center @min-[860px]:row-auto',
                    )}>
                    {renderCell(actions)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DataList>
  );
}
