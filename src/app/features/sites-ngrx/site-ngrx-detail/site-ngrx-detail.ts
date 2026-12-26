import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { Observable, Subject, take, takeUntil, withLatestFrom } from 'rxjs';
import { Store } from '@ngrx/store';

import { PageHeader } from '../../../shared/components/page-header/page-header';
import {
  ActionButton,
  ActionLink,
  FooterActions,
  HeaderActions
} from '../../../shared/actions/action-data';
import { DetailBase } from '../../../shared/components/base/detail-base/detail-base';
import { IClient, IJob, ISite } from '../../../model/models';
import { selectSiteById } from '../+state/sites-ngrx.selectors';
import { selectClientById } from '../../clients-ngrx/+state/clients-ngrx.selectors';
import { CoreDataActions } from '../../../core/+state/core.actions';
import { selectJobById } from '../../jobs-ngrx/+state/jobs-ngrx.selectors';
import { PageFooter } from '../../../shared/components/page-footer/page-footer';
import { DeleteButton } from '../../../shared/buttons/delete-button';
import * as Const from '../../../constants';
import { selectClients, selectJobs } from '../../../core/+state/core.selectors';
import { SitesNgrxActions } from '../+state/sites-ngrx.actions';

@Component({
  imports: [PageHeader, AsyncPipe, RouterLink, PageFooter],
  selector: 'app-site-ngrx-detail',
  styleUrl: './site-ngrx-detail.scss',
  templateUrl: './site-ngrx-detail.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true
})
export class SiteNgrxDetail extends DetailBase implements OnInit, OnDestroy {
  private router = inject(Router);
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  goToEditSite = () => this.router.navigate(['/sites-ngrx', this.siteId, 'edit']);
  goToSiteList = () => this.router.navigate(['/sites-ngrx', 'list']);

  siteListLink = new ActionLink('siteListLink', 'Sites', '/sites-ngrx/list', '', this.goToSiteList);
  headerData = new HeaderActions('site-detail', 'Site detail', [], [this.siteListLink.data]);

  editButton = new ActionButton(
    'editBtn',
    'Edit',
    'button',
    'btn btn-primary',
    false,
    null,
    null,
    this.goToEditSite
  );
  footerData = new FooterActions([this.editButton, new DeleteButton()]);

  site$: Observable<ISite>;
  client$: Observable<IClient> | undefined;
  job$: Observable<IJob> | undefined;

  siteId = 0;
  clientId = 0;
  jobId = 0;

  destroy$ = new Subject<void>();

  NO_JOB = Const.NO_JOB;

  override deleteStatus = '';

  override preDelete(): void {}

  override async delete(): Promise<string> {
    this.deleteSite();
    // FIXME: dummy return for now - will update all other pages' delete() methods to be similar, relying on state.opStatus
    return '';
  }

  override postDelete(): void {}

  deleteSite() {
    this.store
      .select(selectSiteById(this.siteId))
      .pipe(
        withLatestFrom(this.store.select(selectClients), this.store.select(selectJobs)),
        take(1)
      )
      .subscribe(([site, clients, jobs]) => {
        const clientItem = clients.find((client) => client.client_id === site.client_id);
        if (clientItem) {
          const clientWithoutSite = {
            ...clientItem,
            site_ids: clientItem.site_ids.filter((site_id) => site_id !== site.site_id)
          };
          delete (clientWithoutSite as any)._id;
          this.store.dispatch(
            SitesNgrxActions.deleteSite({
              site,
              client: clientWithoutSite
            })
          );
        }
      });
  }

  async onClickDelete() {
    this.deleteAndReload(['sites', 'jobs', 'clients'], this.goToSiteList);
  }

  setSiteId() {
    const siteId = this.route.snapshot.paramMap.get('id');
    this.siteId = siteId ? +siteId : 0;
  }

  constructor() {
    super();
    this.setSiteId();
    this.site$ = this.store.select(selectSiteById(this.siteId)).pipe(takeUntil(this.destroy$));
  }

  ngOnInit(): void {
    this.store.dispatch(CoreDataActions.loadAllData({ refresh: false }));

    this.site$.subscribe((site) => {
      if (site) {
        this.clientId = site.client_id;
        this.client$ = this.store.select(selectClientById(this.clientId));
        this.jobId = site.job_id;
        this.job$ = this.store.select(selectJobById(this.jobId));
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
