import { ChevronDownIcon } from 'lucide-react';
import { FC, ReactNode, useState } from 'react';

import { MissionModel } from '@/entities/mission/mission.model';
import { MissionStatus, MissionVersion } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Popover } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';

import {
  BLOCK_CLASS_NAME,
  BUTTON_CLASS_NAME,
  EYEBROW_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

/** Смуга дії: текст ліворуч, кнопки праворуч, на вузькому екрані кнопки під текстом. */
const STRIP_CLASS_NAME = cn(
  BLOCK_CLASS_NAME,
  'flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border border-lime-400/25 bg-linear-to-b from-lime-700/16 to-white/4',
);
const STRIP_ACTIONS_CLASS_NAME =
  'grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-flow-col sm:grid-cols-none sm:auto-cols-[minmax(9.5rem,auto)]';

const Strip: FC<{ eyebrow: string; title: ReactNode; text?: string; danger?: boolean; children: ReactNode }> = ({
  eyebrow,
  title,
  text,
  danger,
  children,
}) => (
  <section className={cn(STRIP_CLASS_NAME, danger && 'border-red-400/35 from-red-700/22')}>
    <div className="min-w-0">
      <p className={cn(EYEBROW_CLASS_NAME, danger && 'text-red-300')}>{eyebrow}</p>
      <h2 className="mt-0.5 text-[1.1875rem] leading-tight font-bold wrap-anywhere">{title}</h2>
      {text && <p className="mt-0.5 text-zinc-300">{text}</p>}
    </div>
    <div className={STRIP_ACTIONS_CLASS_NAME}>{children}</div>
  </section>
);

const STATUSES = [
  MissionStatus.APPROVED,
  MissionStatus.IN_REVIEW,
  MissionStatus.PENDING_GAME_APPROVAL,
  MissionStatus.CHANGES_REQUESTED,
  MissionStatus.PENDING_APPROVAL,
];

type MenuItem = { label: ReactNode; onSelect: () => void; className?: string };
type MenuGroup = { title?: string; items: MenuItem[] };

const ActionButton: FC<{ children: ReactNode; primary?: boolean; onClick: () => void }> = ({
  children,
  primary,
  onClick,
}) => (
  <Button
    type="button"
    variant={primary ? undefined : 'secondary'}
    onClick={onClick}
    className={cn(primary ? BUTTON_CLASS_NAME : SOFT_BUTTON_CLASS_NAME, 'w-full min-w-0 px-3')}>
    {children}
  </Button>
);

const ActionsMenu: FC<{ label: string; groups: MenuGroup[] }> = ({ label, groups }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      open={isOpen}
      onChange={setIsOpen}
      className="w-(--radix-popover-trigger-width) min-w-60 border-transparent bg-neutral-800 p-1.5 shadow-2xl"
      trigger={
        <Button type="button" variant="secondary" className={cn(SOFT_BUTTON_CLASS_NAME, 'w-full min-w-0 px-2')}>
          {label}
          <ChevronDownIcon aria-hidden className="size-4.5" />
        </Button>
      }>
      {groups
        .filter(group => group.items.length > 0)
        .map((group, groupIndex) => (
          <div key={group.title ?? groupIndex}>
            {group.title && <p className="px-3 pt-2 text-[15px] wrap-anywhere text-zinc-400">{group.title}</p>}
            {group.items.map((item, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  item.onSelect();
                }}
                className={cn(
                  'flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left outline-none hover:bg-white/10 focus-visible:bg-white/10',
                  item.className,
                )}>
                {item.label}
              </button>
            ))}
          </div>
        ))}
    </Popover>
  );
};

const StatusLabel: FC<{ status: MissionStatus; children?: ReactNode }> = ({ status, children }) => (
  <>
    <span
      aria-hidden
      className={cn('size-2.25 shrink-0 rounded-full bg-current', MissionModel.statusTextColors[status])}
    />
    {children ?? MissionModel.statusLabels[status]}
  </>
);

type MissionActionsProps = {
  version?: MissionVersion;
  isArchived: boolean;
  /** Автор або співавтор: саме їм треба виправити версію, яка потребує змін. */
  isAuthor: boolean;
  canEditMission: boolean;
  canEditVersion: boolean;
  canChangeStatus: boolean;
  canChangeState: boolean;
  canDeleteMission: boolean;
  onChangeStatus: (version: MissionVersion, status: MissionStatus) => void;
  onCreateVersion: () => void;
  onEditVersion: (version: MissionVersion) => void;
  onEditMission: () => void;
  onChangeState: () => void;
  onDeleteMission: () => void;
};

/** Дії з місією та обраною версією. Гравець без прав цього блока не бачить. */
export const MissionActions: FC<MissionActionsProps> = ({
  version,
  isArchived,
  isAuthor,
  canEditMission,
  canEditVersion,
  canChangeStatus,
  canChangeState,
  canDeleteMission,
  onChangeStatus,
  onCreateVersion,
  onEditVersion,
  onEditMission,
  onChangeState,
  onDeleteMission,
}) => {
  const isReviewer = canChangeStatus && Boolean(version);
  const isManager = canEditMission || canChangeState || canDeleteMission;

  if (!isReviewer && !isManager) return null;

  const renderReview = (current: MissionVersion) => {
    const { status } = current;
    const isWaiting = status === MissionStatus.PENDING_APPROVAL;
    const isChecking = status === MissionStatus.IN_REVIEW || status === MissionStatus.PENDING_GAME_APPROVAL;
    const menu = (
      <ActionsMenu
        label={isWaiting || isChecking ? 'Інший статус' : 'Змінити статус'}
        groups={[
          {
            items: STATUSES.filter(item => item !== status).map(item => ({
              label: <StatusLabel status={item} />,
              onSelect: () => onChangeStatus(current, item),
            })),
          },
        ]}
      />
    );

    const title = isWaiting ? (
      `Версія ${current.version} чекає перевірки`
    ) : isChecking ? (
      `Який результат перевірки ${current.version}?`
    ) : (
      <>
        Статус {current.version}:{' '}
        <span className={MissionModel.statusTextColors[status]}>{MissionModel.statusLabels[status].toLowerCase()}</span>
      </>
    );

    return (
      <Strip eyebrow="Перевірка" title={title}>
        {isWaiting && (
          <div className="max-sm:col-span-2">
            <ActionButton primary onClick={() => onChangeStatus(current, MissionStatus.IN_REVIEW)}>
              <StatusLabel status={MissionStatus.IN_REVIEW}>Взяти на перевірку</StatusLabel>
            </ActionButton>
          </div>
        )}
        {isChecking && (
          <>
            <ActionButton onClick={() => onChangeStatus(current, MissionStatus.APPROVED)}>
              <StatusLabel status={MissionStatus.APPROVED} />
            </ActionButton>
            <ActionButton onClick={() => onChangeStatus(current, MissionStatus.CHANGES_REQUESTED)}>
              <StatusLabel status={MissionStatus.CHANGES_REQUESTED} />
            </ActionButton>
          </>
        )}
        <div className="max-sm:col-span-2">{menu}</div>
      </Strip>
    );
  };

  const renderManagement = () => {
    const missionItems: MenuItem[] = [];

    if (canEditMission) missionItems.push({ label: 'Редагувати місію', onSelect: onEditMission });
    if (canChangeState) {
      missionItems.push({ label: isArchived ? 'Повернути з архіву' : 'В архів', onSelect: onChangeState });
    }
    if (canDeleteMission) {
      missionItems.push({ label: 'Видалити місію', onSelect: onDeleteMission, className: 'text-red-300' });
    }

    const menu = (
      <ActionsMenu
        label="Керувати"
        groups={[
          {
            title: `Версія ${version?.version}`,
            items:
              version && canEditVersion ? [{ label: 'Редагувати версію', onSelect: () => onEditVersion(version) }] : [],
          },
          { title: 'Місія', items: missionItems },
        ]}
      />
    );

    const eyebrow = isAuthor ? 'Ваша місія' : 'Керування';

    // Першу версію додають кнопкою на місці сторін.
    if (!version || !canEditVersion) {
      return (
        <Strip
          eyebrow={eyebrow}
          title={isArchived ? 'Місія в архіві' : 'Керування місією'}
          text={isArchived ? 'Створювати та редагувати версії не можна.' : undefined}>
          <div className="max-sm:col-span-2">{menu}</div>
        </Strip>
      );
    }

    if (isAuthor && version.status === MissionStatus.CHANGES_REQUESTED) {
      return (
        <Strip
          danger
          eyebrow={eyebrow}
          title={`Версія ${version.version} потребує змін`}
          text="Перезалийте файл або створіть нову версію. Що саме виправити, перевіряючий пише в коментарях.">
          <ActionButton primary onClick={() => onEditVersion(version)}>
            Замінити файл
          </ActionButton>
          <ActionButton onClick={onCreateVersion}>Нова версія</ActionButton>
          <div className="max-sm:col-span-2">{menu}</div>
        </Strip>
      );
    }

    return (
      <Strip
        eyebrow={eyebrow}
        title={isAuthor ? 'Оновили місію? Додайте нову версію' : 'Керування місією'}
        text={isAuthor ? 'Перевіряючий отримає її на перевірку.' : undefined}>
        <ActionButton primary onClick={onCreateVersion}>
          Нова версія
        </ActionButton>
        {menu}
      </Strip>
    );
  };

  return (
    <div className="grid gap-2">
      {isReviewer && version && renderReview(version)}
      {isManager && renderManagement()}
    </div>
  );
};
