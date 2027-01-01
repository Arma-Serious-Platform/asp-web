import { Loader } from '@/shared/state/loader';
import { Visibility } from '@/shared/state/visibility';
import { makeAutoObservable } from 'mobx';

import { CommentViewModel } from '@/entities/comment/types';

export class DeleteMissionCommentState {
  constructor() {
    makeAutoObservable(this);
  }

  loader = new Loader();

  visibility = new Visibility<{
    comment: Pick<CommentViewModel, 'id'> & Partial<CommentViewModel>;
  }>();
}
