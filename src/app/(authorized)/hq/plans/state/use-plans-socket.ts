import { useEffect } from 'react';
import { io } from 'socket.io-client';

import { env } from '@/shared/config/env';

import { HqPlansState } from './hq-plans.state';
import { PlanCommentsState } from './plan-comments.state';

/** Зміни інших командирів приходять одразу, без оновлення сторінки. Викликати в observer-компоненті. */
export const usePlansSocket = (plans: HqPlansState, comments: PlanCommentsState) => {
  const planIds = plans.list.map(plan => plan.id).join();

  useEffect(() => {
    const apiBaseUrl = env.apiUrl?.replace(/\/api\/?$/, '');
    if (!planIds || !apiBaseUrl) return;

    const socket = io(`${apiBaseUrl}/headquarters`, { withCredentials: true, transports: ['websocket'] });

    let wasConnected = false;

    socket.on('connect', () => {
      for (const gamePlanId of planIds.split(',')) {
        socket.emit('join_game_plan', { gamePlanId }, (response?: { error?: string }) => {
          if (response?.error) {
            console.error(`Failed to join headquarters game plan room ${gamePlanId}:`, response.error);
          }
        });
      }

      if (wasConnected) {
        void plans.refresh();
        if (comments.planId) void comments.load(comments.planId);
      }
      wasConnected = true;
    });

    socket.on('game_plan_updated', plans.replacePlan);
    socket.on('commander_changed', plans.replacePlan);
    socket.on('hq_squad_changed', plans.replacePlan);
    socket.on('slot_updated', plans.receiveSlot);
    socket.on('comment_created', comments.add);
    socket.on('comment_updated', comments.replace);
    socket.on('comment_deleted', comments.remove);

    return () => {
      socket.disconnect();
    };
  }, [planIds, plans, comments]);
};
