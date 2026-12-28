import { ColumnDef } from '@tanstack/react-table';

import { SideModel } from '@/entities/side/side.model';
import { SideTypeText } from '@/entities/side/ui/side-text';

export const columns: ColumnDef<SideModel>[] = [
  {
    id: 'name',
    header: 'Назва',
    cell: ({ row }) => row.original.name,
  },
  {
    id: 'type',
    header: 'Тип',
    meta: { label: 'Тип' },
    cell: ({ row }) => <SideTypeText type={row.original.data.type} />,
  },
  {
    id: 'server',
    header: 'Сервер',
    meta: { label: 'Сервер' },
    cell: ({ row }) => row.original.data.server?.name ?? '—',
  },
  {
    id: 'squads',
    header: 'Загонів',
    meta: { label: 'Загонів' },
    cell: ({ row }) => <span className="tabular-nums">{row.original.data.squads.length}</span>,
  },
];
