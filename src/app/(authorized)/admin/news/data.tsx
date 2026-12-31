import { ColumnDef } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { BellIcon, NewspaperIcon, Trash2Icon } from 'lucide-react';

import { NewsModel } from '@/entities/news';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { MenuItem, MenuSeparator, RowMenu } from '@/shared/ui/moleculas/menu';
import { AdminImage } from '../ui/admin-image';
import { EditButton } from '../ui/row-actions';
import { StatusDot } from '../ui/status-dot';
import { newsPageState } from './state/news-page.state';

export const columns: ColumnDef<NewsModel>[] = [
  {
    id: 'title',
    header: 'Заголовок',
    meta: { width: 'minmax(0,2.4fr)' },
    cell: ({ row }) => (
      <span className="flex items-center gap-3">
        <AdminImage isCover url={row.original.data.image?.url} icon={NewspaperIcon} />
        <span className="min-w-0">{row.original.title}</span>
      </span>
    ),
  },
  {
    id: 'type',
    header: 'Тип',
    cell: ({ row }) => row.original.typeLabel,
  },
  {
    id: 'published',
    header: 'Статус',
    cell: ({ row }) => (
      <StatusDot tone={row.original.data.published ? 'success' : 'warning'}>
        {row.original.data.published ? 'Опубліковано' : 'Чернетка'}
      </StatusDot>
    ),
  },
  {
    id: 'date',
    header: 'Дата',
    meta: { width: '5.75rem' },
    cell: ({ row }) => (
      <span className="text-zinc-300 tabular-nums">{dayjs(row.original.data.date).format('DD.MM.YYYY')}</span>
    ),
  },
  {
    id: 'author',
    header: 'Автор',
    meta: { width: 'minmax(0,0.8fr)', label: 'Автор' },
    cell: ({ row }) =>
      row.original.data.author ? (
        <UserNicknameText user={row.original.data.author} link={false} className="font-semibold" />
      ) : (
        <span className="text-zinc-400">—</span>
      ),
  },
  {
    id: 'actions',
    meta: { width: '5.375rem' },
    cell: ({ row }) => {
      const news = row.original.data;
      const { modal } = newsPageState.manageNews;

      return (
        <>
          <EditButton name={news.title} onClick={() => modal.open({ news, mode: 'manage' })} />
          <RowMenu title={`Дії: ${news.title}`}>
            <MenuItem icon={<BellIcon />} onSelect={() => modal.open({ news, mode: 'announce' })}>
              Надіслати сповіщення
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash2Icon />} danger onSelect={() => modal.open({ news, mode: 'delete' })}>
              Видалити
            </MenuItem>
          </RowMenu>
        </>
      );
    },
  },
];
