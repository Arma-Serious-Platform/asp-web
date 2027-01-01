'use client';

import { LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { squadsPageState } from '@/app/squads/state/squads-page.state';
import { session } from '@/entities/session/session.state';
import { SquadModel } from '@/entities/squad/squad.model';
import { ROUTES } from '@/shared/config/routes';
import { specializationsApi, squadsApi } from '@/shared/sdk';
import { Specialization, SquadJoinRequest } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

import { getSideTheme, PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';
import { SquadHero } from './ui/squad-hero';
import { SquadNav } from './ui/squad-nav';
import { SquadRoster } from './ui/squad-roster';

/** Запасний варіант, якщо довідник недоступний: лише ті спеціалізації, що є в бійців. */
const getMembersSpecializations = (squad: SquadModel): Specialization[] => {
  const all = (squad.data.members ?? []).flatMap(member => (member.specializations ?? []) as Specialization[]);

  return [...new Map(all.map(specialization => [specialization.id, specialization])).values()];
};

export default observer(function SquadDetailPage() {
  const params = useParams();
  const squadId = params?.id as string;

  const [squad, setSquad] = useState<SquadModel | null>(null);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [joinRequests, setJoinRequests] = useState<SquadJoinRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const loadSquad = useCallback(async () => {
    if (!squadId) return;

    setIsLoading(true);
    setNotFound(false);

    try {
      const [{ data }, allSpecializations] = await Promise.all([
        squadsApi.findSquadById(squadId),
        specializationsApi.findSpecializations().then(
          response => response.data,
          () => null,
        ),
      ]);
      const model = new SquadModel(data);

      setSquad(model);
      setSpecializations(allSpecializations ?? getMembersSpecializations(model));
    } catch (error) {
      console.error(error);
      setSquad(null);
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  }, [squadId]);

  useEffect(() => {
    void loadSquad();
  }, [loadSquad]);

  useEffect(() => {
    // Список потрібен для переходу до сусідніх загонів; зі сторінки загонів він уже завантажений.
    if (squadsPageState.squads.data.length === 0) void squadsPageState.squads.loadAll();
  }, []);

  const canRequestToJoin = Boolean(session.isAuthorized && session.user?.data && !session.user?.data.squad);

  useEffect(() => {
    if (!canRequestToJoin) {
      setJoinRequests([]);
      return;
    }

    const loadJoinRequests = async () => {
      try {
        const { data } = await squadsApi.mySquadJoinRequests();
        setJoinRequests(data);
      } catch (error) {
        console.error(error);
      }
    };

    void loadJoinRequests();
  }, [canRequestToJoin]);

  const squadData = squad?.data;
  const squads = squadsPageState.squads.data;
  // В адресі може бути тег або назва загону: /squads/ДЛТ. Тоді id беремо із завантаженого загону.
  const currentSquadId = squads.some(item => item.id === squadId) ? squadId : squad?.id;
  const currentUserId = session.user?.data?.id;
  const pendingJoinRequest = squadData
    ? (joinRequests.find(request => request.squadId === squadData.id && request.status === 'PENDING') ??
      squadData.joinRequests?.find(request => request.userId === currentUserId && request.status === 'PENDING') ??
      null)
    : null;

  return (
    <Layout className="relative isolate flex-1">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-black/45">
        {squad && <div className={cn('absolute inset-x-0 top-0 h-[62.5rem]', getSideTheme(squad.sideType).light)} />}
      </div>

      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-2 pb-10 lg:pt-3 lg:pb-14')}>
        <div className={PAGE_WIDTH_CLASS_NAME}>
          <SquadNav squadId={currentSquadId} squads={squads} />

          {isLoading ? (
            <div className="flex min-h-[60vh] items-center justify-center">
              <LoaderIcon className="size-8 animate-spin text-zinc-300" />
            </div>
          ) : notFound || !squad ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
              <p className="text-lg text-zinc-300">Загін не знайдено або недоступний.</p>
              <Button asChild variant="outline">
                <Link href={ROUTES.squads}>Повернутися до загонів</Link>
              </Button>
            </div>
          ) : (
            <>
              <SquadHero
                squad={squad}
                canRequestToJoin={canRequestToJoin}
                pendingJoinRequest={pendingJoinRequest}
                onJoinRequestCreated={request =>
                  setJoinRequests(current => [...current.filter(item => item.id !== request.id), request])
                }
              />
              <SquadRoster squad={squad} specializations={specializations} />
            </>
          )}
        </div>
      </div>
    </Layout>
  );
});
