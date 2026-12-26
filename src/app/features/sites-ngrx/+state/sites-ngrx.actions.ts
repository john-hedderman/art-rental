import { createActionGroup, props } from '@ngrx/store';
import { IClient, ISite } from '../../../model/models';

export const SitesNgrxActions = createActionGroup({
  source: 'Sites',
  events: {
    'Update Site': props<{
      isEdit: boolean;
      site: ISite;
      oldClient: IClient;
      newClient: IClient;
    }>(),
    'Update Site Success': props<{
      site: ISite;
      oldClient: IClient;
      newClient: IClient;
    }>(),
    'Update Site Update Client': props<{ client: IClient }>(),
    'Update Site Update Client Success': props<{ client: IClient }>(),

    'Delete Site': props<{ site: ISite; client: IClient }>(),
    'Delete Site Success': props<{ site: ISite; client: IClient }>(),
    'Delete Site Update Client': props<{ site: ISite; client: IClient }>(),
    'Delete Site Update Client Success': props<{ client: IClient }>()
  }
});
