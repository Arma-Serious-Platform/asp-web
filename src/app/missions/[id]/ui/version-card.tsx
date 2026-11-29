'use client';

import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';
import {
  CalendarIcon,
  CloudSunIcon,
  ClockIcon,
  UsersIcon,
  DownloadIcon,
  EditIcon,
  CheckCircleIcon,
  InfoIcon,
  Trash2Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  UserCheckIcon,
  MapIcon,
  UserIcon,
} from 'lucide-react';
import { MissionVersion, MissionStatus, MissionObjective } from '@/shared/sdk/types';
import { View } from '@/features/view';
import { session } from '@/entities/session/session.state';
import { FC, useState } from 'react';
import dayjs from 'dayjs';
import Link from 'next/link';
import { ROUTES } from '@/shared/config/routes';
import { UniformSection } from '@/entities/mission/uniform-section';
import { MissionSlotsSection } from '@/entities/mission/mission-slots-section';
import { WeaponrySection } from '@/entities/mission/weaponry-section';
import { Popover, PopoverTrigger } from '@/shared/ui/moleculas/popover';
import { Tooltip } from '@/shared/ui/moleculas/tooltip';
import { ScreenshotPreviewDialog } from '@/shared/ui/moleculas/screenshot-preview-dialog';
import { MessageContent } from '@/entities/comment/lexical-message';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { MissionModel } from '@/entities/mission/mission.model';

/** Two side columns (w-72) + gap-3 — keeps compact cards from resizing when spoilers open */
const COMPACT_CARD_WIDTH = 'w-[1/2]';

type MissionVersionCardProps = {
  canEdit: boolean;
  version: MissionVersion;
  missionId: string;
  missionObjective?: MissionObjective | null;
  fullWidth?: boolean;
  onEdit: (version: MissionVersion) => void;
  canDelete?: boolean;
  canChangeStatus?: boolean;
  defaultSectionsOpen?: boolean;
  onDelete?: (version: MissionVersion) => void;
  onChangeStatus: (params: { missionId: string; version: MissionVersion; status: MissionStatus }) => void;
};

export const MissionVersionCard: FC<MissionVersionCardProps> = ({
  version,
  missionId,
  missionObjective,
  canEdit,
  fullWidth = false,
  onEdit,
  canDelete,
  canChangeStatus = true,
  defaultSectionsOpen = false,
  onDelete,
  onChangeStatus,
}) => {
  const [isAttackWeaponryOpen, setIsAttackWeaponryOpen] = useState(defaultSectionsOpen);
  const [isDefenseWeaponryOpen, setIsDefenseWeaponryOpen] = useState(defaultSectionsOpen);
  const [isAttackUniformOpen, setIsAttackUniformOpen] = useState(defaultSectionsOpen);
  const [isDefenseUniformOpen, setIsDefenseUniformOpen] = useState(defaultSectionsOpen);
  const [isFriendlyWeaponryOpen, setIsFriendlyWeaponryOpen] = useState(defaultSectionsOpen);
  const [isFriendlyUniformOpen, setIsFriendlyUniformOpen] = useState(defaultSectionsOpen);
  const [isAttackSlotsOpen, setIsAttackSlotsOpen] = useState(false);
  const [isDefenseSlotsOpen, setIsDefenseSlotsOpen] = useState(false);
  const [isFriendlySlotsOpen, setIsFriendlySlotsOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [previewScreenshots, setPreviewScreenshots] = useState<MissionVersion['attackScreenshots']>([]);
  const [previewScreenshotIndex, setPreviewScreenshotIndex] = useState(0);

  const sideLabels = MissionModel.getMissionSideRoleLabels(missionObjective);
  const attackWeaponry = (version.weaponry || []).filter(w => w.type === version.attackSideType);
  const defenseWeaponry = (version.weaponry || []).filter(w => w.type === version.defenseSideType);
  const {
    attack: resolvedAttackUniformScreenshots,
    defense: resolvedDefenseUniformScreenshots,
    friendly: resolvedFriendlyUniformScreenshots,
  } = MissionModel.resolveUniformScreenshots(version);
  const previewScreenshotUrl = previewScreenshots?.[previewScreenshotIndex]?.url || null;
  const hasPreview = Boolean(previewScreenshotUrl);
  const canNavigatePreview = (previewScreenshots?.length || 0) > 1;
  const hasVersionMeta = Boolean(version.inGameTime || version.weather);

  const handleOpenPreview = (screenshots: NonNullable<MissionVersion['attackScreenshots']>, startIndex: number) => {
    setPreviewScreenshots(screenshots);
    setPreviewScreenshotIndex(startIndex);
  };

  const handleClosePreview = () => {
    setPreviewScreenshotIndex(0);
    setPreviewScreenshots([]);
  };

  const showPreviousScreenshot = () => {
    if (!previewScreenshots?.length) return;
    setPreviewScreenshotIndex(prev => (prev === 0 ? previewScreenshots.length - 1 : prev - 1));
  };

  const showNextScreenshot = () => {
    if (!previewScreenshots?.length) return;
    setPreviewScreenshotIndex(prev => (prev === previewScreenshots.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className={cn(
        'paper relative flex flex-col gap-4 rounded-xl border p-4 shadow-lg transition-all duration-300 hover:border-lime-500/50',
        fullWidth ? 'w-full' : cn(COMPACT_CARD_WIDTH, 'max-w-full self-start'),
      )}>
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-white">Версія {version.version}</h3>
            <View.Condition if={version.status === MissionStatus.CHANGES_REQUESTED}>
              <Tooltip trigger={<InfoIcon className="size-4 text-zinc-400" />}>
                <span>Версія {version.version} потребує змін. Перезалийте файл або створіть нову версію.</span>
              </Tooltip>
            </View.Condition>
            {session.canReviewMissions && canChangeStatus ? (
              <Popover
                asChild
                className="p-4 flex flex-col gap-2 w-fit"
                trigger={
                  <button
                    type="button"
                    className={cn(
                      'flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border cursor-pointer transition-opacity hover:opacity-80',
                      MissionModel.statusColors[version.status],
                    )}>
                    {MissionModel.statusLabels[version.status]}
                    <EditIcon className="size-3" />
                  </button>
                }>
                {[
                  MissionStatus.APPROVED,
                  MissionStatus.IN_REVIEW,
                  MissionStatus.PENDING_GAME_APPROVAL,
                  MissionStatus.CHANGES_REQUESTED,
                  MissionStatus.PENDING_APPROVAL,
                ]
                  .filter(status => status !== version.status)
                  .map(status => (
                    <Button
                      className="justify-start w-full"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        onChangeStatus({
                          missionId,
                          version,
                          status,
                        });
                      }}>
                      <CheckCircleIcon className={cn('size-4', MissionModel.statusTextColors[status])} />
                      {MissionModel.statusLabels[status]}
                    </Button>
                  ))}
              </Popover>
            ) : (
              <span
                className={cn(
                  'px-2 py-0.5 rounded text-xs font-semibold border',
                  MissionModel.statusColors[version.status],
                )}>
                {MissionModel.statusLabels[version.status]}
              </span>
            )}
            {version.reviewer && (
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <UserIcon className="size-3.5 text-lime-500" />
                <span>Перевіряючий:</span>
                <UserNicknameText user={version.reviewer} className="text-zinc-200" />
              </div>
            )}
            {version.rating && <span className="text-sm text-yellow-400">⭐ {version.rating}</span>}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {version.file?.url && (
              <Button asChild variant="default" size="sm" className="w-fit">
                <Link href={version.file.url} download={version.file.filename ?? true}>
                  <DownloadIcon className="size-4" />
                  Завантажити
                </Link>
              </Button>
            )}
            <View.Condition if={canEdit}>
              <Button variant="secondary-gold" size="sm" className="w-fit" onClick={() => onEdit(version)}>
                <EditIcon className="size-4" />
                Редагувати
              </Button>
            </View.Condition>
            {version.file?.url && (
              <Button asChild variant="secondary" size="sm" className="w-fit">
                <a href={ROUTES.apmo(version.file.url)} target="_blank" rel="noopener noreferrer">
                  <MapIcon className="size-4" />
                  Відкрити в APMO
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Sides */}
        {hasVersionMeta && (
          <div className="flex flex-wrap gap-3 rounded-lg border border-white/5 bg-black/30 px-3 py-2 text-sm text-zinc-300">
            {version.inGameTime && (
              <div className="flex items-center gap-2">
                <ClockIcon className="size-4 text-lime-500" />
                <span>{dayjs(version.inGameTime).format('HH:mm')}</span>
              </div>
            )}
            {version.weather && (
              <div className="flex items-center gap-2">
                <CloudSunIcon className="size-4 text-lime-500" />
                <span>{version.weather}</span>
              </div>
            )}
          </div>
        )}

        {version.changelog && (
          <div className="rounded-lg border border-white/5 bg-black/30 p-3">
            <button
              type="button"
              onClick={() => setIsChangelogOpen(prev => !prev)}
              className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wide text-zinc-400 transition-colors hover:text-zinc-200">
              <span>Список змін</span>
              {isChangelogOpen ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
            </button>
            {isChangelogOpen && (
              <div className="mt-2">
                <MessageContent message={version.changelog} textOnly />
              </div>
            )}
          </div>
        )}

        <div className={cn('flex flex-col gap-3', fullWidth ? 'w-full' : COMPACT_CARD_WIDTH)}>
          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Attack Side */}
            <div
              className={cn(
                'flex min-w-0 flex-col gap-3 rounded-lg border border-white/5 bg-black/40 p-4 transition-colors hover:border-white/10',
                fullWidth ? 'flex-1' : 'w-72 shrink-0',
              )}>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">{sideLabels.attack}</span>
                <div className="flex items-center justify-between">
                  <span className={cn('text-base font-bold', MissionModel.sideTypeColors[version.attackSideType])}>
                    {version.attackSideName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <UsersIcon className="size-4 text-zinc-400" />
                    <span className={cn('text-sm font-semibold', MissionModel.sideTypeColors[version.attackSideType])}>
                      {version.attackSideSlots}
                    </span>
                  </div>
                </div>
              </div>
              <WeaponrySection
                weaponry={attackWeaponry}
                isOpen={isAttackWeaponryOpen}
                setIsOpen={setIsAttackWeaponryOpen}
                sideType={version.attackSideType}
              />
              <UniformSection
                screenshots={resolvedAttackUniformScreenshots}
                isOpen={isAttackUniformOpen}
                setIsOpen={setIsAttackUniformOpen}
                onPreview={handleOpenPreview}
              />
              <MissionSlotsSection
                slots={version.slots?.attack}
                isOpen={isAttackSlotsOpen}
                setIsOpen={setIsAttackSlotsOpen}
              />
            </div>

            {/* Defense Side */}
            <div
              className={cn(
                'flex min-w-0 flex-col gap-3 rounded-lg border border-white/5 bg-black/40 p-4 transition-colors hover:border-white/10',
                fullWidth ? 'flex-1' : 'w-72 shrink-0',
              )}>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  {sideLabels.defense}
                </span>
                <div className="flex items-center justify-between">
                  <span className={cn('text-base font-bold', MissionModel.sideTypeColors[version.defenseSideType])}>
                    {version.defenseSideName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <UsersIcon className="size-4 text-zinc-400" />
                    <span className={cn('text-sm font-semibold', MissionModel.sideTypeColors[version.defenseSideType])}>
                      {version.defenseSideSlots}
                    </span>
                  </div>
                </div>
              </div>
              <WeaponrySection
                weaponry={defenseWeaponry}
                isOpen={isDefenseWeaponryOpen}
                setIsOpen={setIsDefenseWeaponryOpen}
                sideType={version.defenseSideType}
              />
              <UniformSection
                screenshots={resolvedDefenseUniformScreenshots}
                isOpen={isDefenseUniformOpen}
                setIsOpen={setIsDefenseUniformOpen}
                onPreview={handleOpenPreview}
              />
              <MissionSlotsSection
                slots={version.slots?.defense}
                isOpen={isDefenseSlotsOpen}
                setIsOpen={setIsDefenseSlotsOpen}
              />
            </div>
          </div>

          {version.friendlySideType && version.friendlySideName && version.friendlySideSlots != null && (
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Союзні фракції</span>
              <div
                className={cn(
                  'flex min-w-0 flex-col gap-3 rounded-lg border border-white/5 bg-black/40 p-4 transition-colors hover:border-white/10',
                  fullWidth ? 'w-full' : 'w-72',
                )}>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className={cn('text-base font-bold', MissionModel.sideTypeColors[version.friendlySideType])}>
                      {version.friendlySideName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <UsersIcon className="size-4 text-zinc-400" />
                      <span
                        className={cn('text-sm font-semibold', MissionModel.sideTypeColors[version.friendlySideType])}>
                        {version.friendlySideSlots}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-500">
                    на боці{' '}
                    {version.friendlyTo === version.attackSideType ? version.attackSideName : version.defenseSideName}
                  </span>
                </div>
                <WeaponrySection
                  weaponry={(version.weaponry || []).filter(w => w.type === version.friendlySideType)}
                  isOpen={isFriendlyWeaponryOpen}
                  setIsOpen={setIsFriendlyWeaponryOpen}
                  sideType={version.friendlySideType}
                />
                <UniformSection
                  screenshots={resolvedFriendlyUniformScreenshots}
                  isOpen={isFriendlyUniformOpen}
                  setIsOpen={setIsFriendlyUniformOpen}
                  onPreview={handleOpenPreview}
                />
                <MissionSlotsSection
                  slots={version.slots?.friendly}
                  isOpen={isFriendlySlotsOpen}
                  setIsOpen={setIsFriendlySlotsOpen}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 text-xs text-zinc-400 pt-2 border-t border-white/5">
          <CalendarIcon className="size-3.5" />
          <span>Останні зміни: {dayjs(version.updatedAt).format('DD.MM.YYYY HH:mm')}</span>
        </div>
      </div>

      <ScreenshotPreviewDialog
        open={hasPreview}
        onOpenChange={open => !open && handleClosePreview()}
        imageUrl={previewScreenshotUrl}
        canNavigate={canNavigatePreview}
        onPrevious={showPreviousScreenshot}
        onNext={showNextScreenshot}
      />
    </div>
  );
};
