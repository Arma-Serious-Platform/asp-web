'use client';

import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import type { CommentViewModel } from '@/entities/comment/types';
import { session } from '@/entities/session/session.state';
import { UserModel } from '@/entities/user/user.model';
import { MessageComposerSubmitPayload } from '@/features/chat/message-composer/message-composer';
import { ROUTES } from '@/shared/config/routes';
import { missionsApi } from '@/shared/sdk';
import { Mission, MissionVersion, State, UserRole } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import {
  BUTTON_CLASS_NAME,
  EMPTY_BLOCK_CLASS_NAME,
  HEADING_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';
import { MissionsLayout } from '../ui/missions-layout';
import { DeleteMissionCommentState } from './state/delete-comment.state';
import { DeleteMissionState } from './state/delete-mission.state';
import { MissionDetailsState } from './state/mission-details.state';
import { ChangeMissionStateModal } from './ui/change-mission-state';
import { ChangeMissionVersionStatusModal } from './ui/change-mission-status';
import { CommentsSection } from './ui/comments-section';
import { CreateUpdateMissionVersionModal } from './ui/create-update-version';
import { DeleteMissionCommentModal } from './ui/delete-comment';
import { DeleteMissionModal } from './ui/delete-mission';
import { MissionActions } from './ui/mission-actions';
import { MissionAbout, MissionHeader } from './ui/mission-header';
import { MissionSides } from './ui/mission-sides';
import { MissionSkeleton } from './ui/mission-skeleton';
import { UpdateMissionModal } from './ui/update-mission';

const BackLink = () => (
  <Button asChild variant="secondary" className={cn(SOFT_BUTTON_CLASS_NAME, 'px-3.5')}>
    <Link href={ROUTES.missions.root}>← Усі місії</Link>
  </Button>
);

const MissionDetailsPage = observer(() => {
  const params = useParams();
  const router = useRouter();
  const missionId = params.id as string;
  const [mission, setMission] = useState<Mission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  /** `null` означає останню версію. */
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const commentsRef = useRef<HTMLElement>(null);
  const missionDetailsState = useMemo(() => new MissionDetailsState(), []);
  const deleteCommentModel = useMemo(() => new DeleteMissionCommentState(), []);
  const deleteMissionState = useMemo(() => new DeleteMissionState(), []);
  const currentUserId = session.user?.data?.id;

  useEffect(() => {
    if (!session.isSessionReady) return;

    if (!session.isAuthorized) {
      router.push(ROUTES.auth.login);
    }
  }, [router, session.isAuthorized, session.isSessionReady]);

  const isMissionAuthor = useMemo(() => {
    return currentUserId === mission?.authorId;
  }, [currentUserId, mission?.authorId]);
  const isMissionCoauthor = useMemo(() => {
    return Boolean(currentUserId && mission?.coauthors?.some(coauthor => coauthor.id === currentUserId));
  }, [currentUserId, mission?.coauthors]);
  const isMissionArchived = mission?.state === State.ARCHIVED;
  const canEditMission = isMissionAuthor || isMissionCoauthor || session.canManageMissions;
  const canEditMissionVersion = canEditMission && !isMissionArchived;
  const canChangeMissionVersionStatus = session.canReviewMissions && !isMissionArchived;
  const canDeleteMission = session.canManageMissions;
  const canChangeMissionState =
    isMissionAuthor ||
    isMissionCoauthor ||
    UserModel.hasAnyRole(session.user?.data?.roles, [UserRole.OWNER, UserRole.UVK]);

  useEffect(() => {
    if (!session.isSessionReady || !session.isAuthorized) return;

    const loadMission = async () => {
      try {
        setIsLoading(true);
        const response = await missionsApi.findMissionById(missionId);
        setMission(response.data);
      } catch (error) {
        console.error('Failed to load mission:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (missionId) {
      loadMission();
    }
  }, [missionId, session.isAuthorized, session.isSessionReady]);

  useEffect(() => {
    if (!session.isSessionReady || !session.isAuthorized) return;

    if (missionId) {
      missionDetailsState.commentModel.pagination.loadAll({
        missionId,
      });
    }
  }, [missionId, session.isAuthorized, session.isSessionReady, missionDetailsState.commentModel.pagination]);

  const handleCreateVersion = () => {
    if (!mission) return;
    if (mission.state === State.ARCHIVED) {
      toast.error('Неможливо створити версію для архівованої місії');
      return;
    }

    missionDetailsState.createUpdateMissionVersionState.visibility.open({
      missionId,
      mission,
    });
  };

  const handleEditVersion = (version: MissionVersion) => {
    if (!mission) return;
    if (mission.state === State.ARCHIVED) {
      toast.error('Неможливо редагувати версію архівованої місії');
      return;
    }

    missionDetailsState.createUpdateMissionVersionState.visibility.open({
      missionId,
      mission,
      version,
    });
  };

  const reloadMission = async () => {
    const response = await missionsApi.findMissionById(missionId);
    setMission(response.data);
    return response.data;
  };

  const handleVersionSaved = async () => {
    const versionsCount = mission?.missionVersions.length ?? 0;
    const nextMission = await reloadMission();

    // Щойно створену версію показуємо одразу, а після редагування лишаємо обрану.
    if (nextMission.missionVersions.length > versionsCount) setSelectedVersionId(null);
  };

  const handleMissionUpdate = () => {
    if (!mission) return;
    missionDetailsState.updateMissionState.visibility.open({
      mission,
    });
  };

  const handleDeleteMission = async (id: string) => {
    try {
      await missionsApi.deleteMission(id);
      toast.success('Місію видалено');
      router.push(ROUTES.missions.root);
    } catch {
      toast.error('Не вдалося видалити місію');
      throw new Error('Delete mission failed');
    }
  };

  const handleChangeMissionState = () => {
    if (!mission) return;

    const nextState = mission.state === State.ARCHIVED ? State.ACTIVE : State.ARCHIVED;
    missionDetailsState.changeMissionStateState.visibility.open({
      mission,
      state: nextState,
    });
  };

  const canDeleteComment = (comment: CommentViewModel) => {
    const userId = session.user?.data?.id;
    const isCommentAuthor = Boolean(userId && (comment.userId === userId || comment.user?.id === userId));

    return session.isHasAdminPanelAccess || isCommentAuthor;
  };

  const canEditComment = (comment: CommentViewModel) => {
    if (session.isCommunicationMuted) {
      return false;
    }

    const userId = session.user?.data?.id;
    return Boolean(userId && (comment.userId === userId || comment.user?.id === userId));
  };

  const handleDeleteComment = (comment: CommentViewModel) => {
    deleteCommentModel.visibility.open({ comment: comment as any });
  };

  const handleEditComment = async (comment: CommentViewModel, payload: MessageComposerSubmitPayload) => {
    await missionDetailsState.commentModel.update(comment.id, missionId, payload);
  };

  if (!session.isSessionReady || !session.isAuthorized) {
    return null;
  }

  if (isLoading) {
    return (
      <MissionsLayout>
        <BackLink />
        <MissionSkeleton />
      </MissionsLayout>
    );
  }

  if (!mission) {
    return (
      <MissionsLayout>
        <div className={EMPTY_BLOCK_CLASS_NAME}>
          <h1 className={HEADING_CLASS_NAME}>Місію не знайдено</h1>
          <p className="mt-1.5 mb-4 text-[17px] text-zinc-300">Можливо, її видалили.</p>
          <Button asChild className={BUTTON_CLASS_NAME}>
            <Link href={ROUTES.missions.root}>До списку місій</Link>
          </Button>
        </div>
      </MissionsLayout>
    );
  }

  const versions = mission.missionVersions ?? [];
  const version = versions.find(item => item.id === selectedVersionId) ?? versions[0];
  const comments = missionDetailsState.commentModel.pagination;
  const commentsCount = comments.loader.isLoading && comments.data.length === 0 ? null : comments.total;

  const openComments = () => {
    const section = commentsRef.current;
    if (!section) return;

    const editor = section.querySelector<HTMLElement>('[contenteditable="true"]');

    section.scrollIntoView({ block: 'start' });
    (commentsCount ? section : (editor ?? section)).focus({ preventScroll: true });
  };

  return (
    <MissionsLayout>
      <ChangeMissionVersionStatusModal
        mission={mission}
        state={missionDetailsState.changeMissionVersionStatusState}
        onSuccess={reloadMission}
      />
      <CreateUpdateMissionVersionModal
        state={missionDetailsState.createUpdateMissionVersionState}
        onSuccess={handleVersionSaved}
      />
      <UpdateMissionModal state={missionDetailsState.updateMissionState} onSuccess={reloadMission} />
      <ChangeMissionStateModal
        state={missionDetailsState.changeMissionStateState}
        onSuccess={state =>
          setMission(currentMission => (currentMission ? { ...currentMission, state } : currentMission))
        }
      />
      <DeleteMissionCommentModal
        model={deleteCommentModel}
        onConfirm={commentId => missionDetailsState.commentModel.remove(missionId, commentId)}
      />
      <DeleteMissionModal state={deleteMissionState} onConfirm={handleDeleteMission} />

      <BackLink />

      <MissionHeader
        mission={mission}
        version={version}
        onSelectVersion={setSelectedVersionId}
        commentsCount={commentsCount}
        onOpenComments={openComments}
      />
      <MissionAbout mission={mission} version={version} />

      <div className="mt-3 grid gap-3 empty:hidden">
        <MissionActions
          version={version}
          isArchived={isMissionArchived}
          isAuthor={isMissionAuthor || isMissionCoauthor}
          canEditMission={canEditMission}
          canEditVersion={canEditMissionVersion}
          canChangeStatus={canChangeMissionVersionStatus}
          canChangeState={canChangeMissionState}
          canDeleteMission={canDeleteMission}
          onChangeStatus={(currentVersion, status) =>
            missionDetailsState.changeMissionVersionStatusState.visibility.open({
              missionId,
              version: currentVersion,
              status,
            })
          }
          onCreateVersion={handleCreateVersion}
          onEditVersion={handleEditVersion}
          onEditMission={handleMissionUpdate}
          onChangeState={handleChangeMissionState}
          onDeleteMission={() =>
            deleteMissionState.visibility.open({ missionId: mission.id, missionName: mission.name })
          }
        />
      </div>

      {version ? (
        <MissionSides version={version} objective={mission.missionObjective} />
      ) : (
        <div className={cn(EMPTY_BLOCK_CLASS_NAME, 'mt-7')}>
          <h2 className={HEADING_CLASS_NAME}>Версій поки немає</h2>
          <p className="mt-1.5 text-[17px] text-zinc-300">
            {canEditMissionVersion
              ? 'Додайте файл місії, щоб її могли перевірити й зіграти.'
              : 'Автор ще не додав файл місії.'}
          </p>
          {canEditMissionVersion && (
            <Button type="button" onClick={handleCreateVersion} className={cn(BUTTON_CLASS_NAME, 'mt-4')}>
              Додати першу версію
            </Button>
          )}
        </div>
      )}

      <div className="mt-7">
        <CommentsSection
          ref={commentsRef}
          missionId={missionId}
          commentModel={missionDetailsState.commentModel}
          canDeleteComment={canDeleteComment}
          canEditComment={canEditComment}
          onDeleteComment={handleDeleteComment}
          onEditComment={handleEditComment}
        />
      </div>
    </MissionsLayout>
  );
});

export default MissionDetailsPage;
