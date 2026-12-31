import { FC, ReactNode } from 'react';
import { CheckIcon } from 'lucide-react';

import { Specialization, SquadRole, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Segment, SegmentOption } from '@/shared/ui/atoms/segment';
import { FOCUS_RING_CLASS_NAME, getSideTheme } from '@/shared/ui/design-system';
import { Subject } from '@/shared/ui/moleculas/subject';
import { DrawerBody } from '@/shared/ui/organisms/drawer';
import { cn } from '@/shared/utils/cn';

const HEADING_CLASS_NAME = 'mb-1.5 text-[1.0625rem] leading-tight font-semibold';

type ManageMemberFieldsProps = {
  member: User;
  /** Позивний з тегом. */
  title: ReactNode;
  /** Роль і спеціалізації під позивним. */
  children: ReactNode;
  sideType?: Parameters<typeof getSideTheme>[0];
  /** Без ролей їх змінити не можна. */
  roleOptions?: SegmentOption<SquadRole>[];
  role: SquadRole;
  onRoleChange: (role: SquadRole) => void;
  specializations: Specialization[];
  isLoadingSpecializations: boolean;
  specializationIds: string[];
  onSpecializationsChange: (ids: string[]) => void;
  disabled: boolean;
  onTransferLeadership?: () => void;
  onKick?: () => void;
};

/** Поля вікна «Керування учасником»: роль, спеціалізації, передача лідерства й вилучення. */
export const ManageMemberFields: FC<ManageMemberFieldsProps> = ({
  member,
  title,
  children,
  sideType,
  roleOptions,
  role,
  onRoleChange,
  specializations,
  isLoadingSpecializations,
  specializationIds,
  onSpecializationsChange,
  disabled,
  onTransferLeadership,
  onKick,
}) => {
  const theme = getSideTheme(sideType);

  const toggleSpecialization = (id: string) =>
    onSpecializationsChange(
      specializationIds.includes(id) ? specializationIds.filter(item => item !== id) : [...specializationIds, id],
    );

  return (
    <DrawerBody className="gap-5">
      <Subject image={member.avatar?.url || '/images/avatar.jpg'} title={title}>
        {children}
      </Subject>

      {roleOptions && (
        <Segment
          label="Роль у загоні"
          groupClassName="max-sm:grid max-sm:grid-cols-2"
          options={roleOptions.map(option => ({ ...option, disabled, activeClassName: theme.active }))}
          value={role}
          onChange={onRoleChange}
        />
      )}

      <section>
        <h3 className={HEADING_CLASS_NAME}>Спеціалізації</h3>
        {isLoadingSpecializations ? (
          <p role="status" className="text-zinc-300">
            Завантаження…
          </p>
        ) : (
          <div role="group" aria-label="Спеціалізації" className="grid grid-cols-2 gap-1 sm:grid-cols-3">
            {specializations.map(specialization => {
              const isSelected = specializationIds.includes(specialization.id);

              return (
                <button
                  key={specialization.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  disabled={disabled}
                  className={cn(
                    FOCUS_RING_CLASS_NAME,
                    'flex min-h-11.5 min-w-0 cursor-pointer items-center gap-2 rounded-[10px] px-2 py-1 text-left text-[0.9375rem] leading-tight text-zinc-300 transition-colors sm:gap-2.5 sm:px-2.5 sm:text-base disabled:pointer-events-none disabled:opacity-45',
                    isSelected ? cn('text-white', theme.active) : 'hover:bg-white/6 hover:text-white',
                  )}
                  onClick={() => toggleSpecialization(specialization.id)}>
                  {specialization.icon?.url ? (
                    <img src={specialization.icon.url} alt="" className="size-6.5 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span
                      aria-hidden
                      className="mx-2 size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: specialization.color || '#84cc16' }}
                    />
                  )}
                  <span className="min-w-0 flex-1 wrap-anywhere">{specialization.name}</span>
                  {isSelected && <CheckIcon aria-hidden className="size-4.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {(onTransferLeadership || onKick) && (
        <section>
          <h3 className={HEADING_CLASS_NAME}>Інші дії</h3>
          <div className="flex flex-wrap gap-2">
            {onTransferLeadership && (
              <Button
                type="button"
                size="md"
                variant="soft"
                className="flex-[1_1_11rem] sm:h-11"
                disabled={disabled}
                onClick={onTransferLeadership}>
                Передати лідерство
              </Button>
            )}
            {onKick && (
              <Button
                type="button"
                size="md"
                variant="soft"
                className="flex-[1_1_11rem] bg-red-600/22 text-red-300 hover:bg-red-600/35 sm:h-11"
                disabled={disabled}
                onClick={onKick}>
                Вилучити із загону
              </Button>
            )}
          </div>
        </section>
      )}
    </DrawerBody>
  );
};
