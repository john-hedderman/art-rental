import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, delay, EMPTY, from, map, mergeMap, of, switchMap, tap } from 'rxjs';

import { SitesNgrxActions } from './sites-ngrx.actions';
import { OperationsService } from '../../../service/operations-service';
import { Collections } from '../../../shared/enums/collections';
import { CoreDataActions } from '../../../core/+state/core.actions';
import { DataService } from '../../../service/data-service';
import * as Const from '../../../constants';
import { IClient } from '../../../model/models';

@Injectable()
export class SiteNgrxEffects {
  private actions$ = inject(Actions);
  private operationsService = inject(OperationsService);
  private dataService = inject(DataService);

  /*******************/
  /*                 */
  /*  Add/Edit Site  */
  /*                 */
  /*******************/

  updateSite$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SitesNgrxActions.updateSite),
      switchMap(({ isEdit, site, oldClient, newClient }) => {
        const siteWithoutEnhancements = { ...site };
        delete siteWithoutEnhancements.client;
        return from(
          this.operationsService.saveDocument2(
            siteWithoutEnhancements,
            Collections.Sites,
            isEdit ? site.site_id : undefined,
            isEdit ? 'site_id' : undefined
          )
        ).pipe(
          map((result) => {
            if (!isEdit && result.insertedId) {
              return SitesNgrxActions.updateSiteSuccess({ site, oldClient, newClient });
            } else if (!isEdit && !result.insertedId) {
              throw new Error('Database error. The site was not saved.');
            } else if (isEdit && result.modifiedCount) {
              return SitesNgrxActions.updateSiteSuccess({ site, oldClient, newClient });
            } else {
              throw new Error('Database error. The site was not saved.');
            }
          }),
          catchError((error) => of(CoreDataActions.generalFailure({ errorMessage: error.message })))
        );
      })
    );
  });

  updateSiteUpdateNewClient$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SitesNgrxActions.updateSiteSuccess),
      switchMap(({ site, newClient }) => {
        const clientItem = { ...newClient } as IClient;
        delete (clientItem as any)._id;
        delete clientItem.contacts;
        delete clientItem.jobs;
        delete clientItem.sites;
        clientItem.site_ids = [
          ...clientItem.site_ids.filter((site_id) => site_id !== site.site_id),
          site.site_id
        ];
        return from(
          this.operationsService.saveDocument2(
            clientItem,
            Collections.Clients,
            clientItem.client_id,
            'client_id'
          )
        ).pipe(
          map((result) => {
            if (result.modifiedCount) {
              return SitesNgrxActions.updateSiteUpdateClientSuccess({ client: clientItem });
            }
            throw new Error('Database error. The updated client was not saved.');
          }),
          catchError((error) => of(CoreDataActions.generalFailure({ errorMessage: error.message })))
        );
      })
    );
  });

  updateSiteUpdateOldClient$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SitesNgrxActions.updateSiteSuccess),
      switchMap(({ site, oldClient }) => {
        if (!oldClient) {
          return EMPTY;
        }
        const clientItem = { ...oldClient } as IClient;
        delete (clientItem as any)._id;
        delete clientItem.contacts;
        delete clientItem.jobs;
        delete clientItem.sites;
        clientItem.site_ids = [
          ...clientItem.site_ids.filter((site_id) => site_id !== site.site_id)
        ];
        return from(
          this.operationsService.saveDocument2(
            clientItem,
            Collections.Clients,
            clientItem.client_id,
            'client_id'
          )
        ).pipe(
          map((result) => {
            if (result.modifiedCount) {
              return SitesNgrxActions.updateSiteUpdateClientSuccess({ client: clientItem });
            }
            throw new Error('Database error. The updated client was not saved.');
          }),
          catchError((error) => of(CoreDataActions.generalFailure({ errorMessage: error.message })))
        );
      })
    );
  });

  updateSiteUpdateClientSuccess$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SitesNgrxActions.updateSiteUpdateClientSuccess),
      delay(Const.STD_DELAY),
      map(() => CoreDataActions.clearOpStatus())
    );
  });

  /*****************/
  /*               */
  /*  Delete Site  */
  /*               */
  /*****************/

  deleteSite$ = createEffect(
    () => {
      return this.actions$.pipe(
        ofType(SitesNgrxActions.deleteSite),
        switchMap(({ site, client }) =>
          from(
            this.operationsService.deleteDocument(Collections.Sites, 'site_id', site.site_id)
          ).pipe(
            map((result) => SitesNgrxActions.deleteSiteSuccess({ site, client })),
            catchError((error) =>
              of(CoreDataActions.generalFailure({ errorMessage: error.message }))
            )
          )
        )
      );
    },
    { functional: true }
  );

  deleteSiteSuccess$ = createEffect(
    () => {
      return this.actions$.pipe(
        ofType(SitesNgrxActions.deleteSiteSuccess),
        switchMap(({ site, client }) => {
          const clientItem = { ...client };
          delete (clientItem as any)._id;
          delete clientItem.contacts;
          delete clientItem.jobs;
          delete clientItem.sites;
          return of(SitesNgrxActions.deleteSiteUpdateClient({ site, client: clientItem }));
        })
      );
    },
    { functional: true }
  );

  deleteSiteUpdateClient$ = createEffect(
    () => {
      return this.actions$.pipe(
        ofType(SitesNgrxActions.deleteSiteUpdateClient),
        mergeMap(({ site, client }) => {
          return from(
            this.dataService.saveDocument(
              client,
              Collections.Clients,
              client.client_id,
              'client_id'
            )
          ).pipe(
            map((result) => SitesNgrxActions.deleteSiteUpdateClientSuccess({ client })),
            catchError((error) =>
              of(CoreDataActions.generalFailure({ errorMessage: error.message }))
            )
          );
        })
      );
    },
    { functional: true }
  );

  deleteSiteUpdateClientSuccess$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SitesNgrxActions.deleteSiteUpdateClientSuccess),
      delay(Const.STD_DELAY),
      map(() => CoreDataActions.clearOpStatus())
    );
  });
}
