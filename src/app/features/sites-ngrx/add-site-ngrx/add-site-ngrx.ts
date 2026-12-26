import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Observable, Subject, take, takeUntil, tap, withLatestFrom } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';

import { PageHeader } from '../../../shared/components/page-header/page-header';
import { ActionLink, FooterActions, HeaderActions } from '../../../shared/actions/action-data';
import { AddBase } from '../../../shared/components/base/add-base/add-base';
import { IClient, ISite } from '../../../model/models';
import * as Const from '../../../constants';
import { PageFooter } from '../../../shared/components/page-footer/page-footer';
import { SaveButton } from '../../../shared/buttons/save-button';
import { ResetButton } from '../../../shared/buttons/reset-button';
import { CancelButton } from '../../../shared/buttons/cancel-button';
import { selectClients } from '../../../core/+state/core.selectors';
import { CoreDataActions } from '../../../core/+state/core.actions';
import { selectSiteById } from '../+state/sites-ngrx.selectors';
import { selectClientById } from '../../clients-ngrx/+state/clients-ngrx.selectors';
import { SitesNgrxActions } from '../+state/sites-ngrx.actions';

@Component({
  imports: [PageHeader, ReactiveFormsModule, RouterLink, AsyncPipe, PageFooter],
  selector: 'app-add-site-ngrx',
  styleUrl: './add-site-ngrx.scss',
  templateUrl: './add-site-ngrx.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true
})
export class AddSiteNgrx extends AddBase implements OnInit, OnDestroy {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private store = inject(Store);

  goToSiteList = () => this.router.navigate(['/sites-ngrx', 'list']);
  siteListLink = new ActionLink('siteListLink', 'Sites', '/sites-ngrx/list', '', this.goToSiteList);
  headerData = new HeaderActions('site-add', 'Add Site', [], [this.siteListLink.data]);
  footerData = new FooterActions([new SaveButton(), new ResetButton(), new CancelButton()]);

  siteForm!: FormGroup;
  siteId!: number;

  site$: Observable<ISite> | undefined;
  clients$: Observable<IClient[]> | undefined;

  destroy$ = new Subject<void>();

  override dbData: ISite = {} as ISite;

  override submitted = false;
  override editMode = false;

  override saveStatus = '';

  // populateData: what about effectively touching the form fields, so the prepopulated fields that
  // the user has never touched can be considered valid, letting the form submission complete
  override populateData(): void {}

  override preSave() {
    this.disableSaveBtn();
    const siteId = this.route.snapshot.paramMap.get('id');
    this.siteId = siteId ? +siteId : Date.now();
    this.siteForm.value.site_id = this.siteId;
    this.siteForm.value.job_id = Const.NO_JOB;
  }

  override async save(): Promise<string> {
    this.submitted = false;
    this.saveSite();
    // FIXME: dummy return for now - will update all other pages' delete() methods to be similar, relying on state.opStatus
    return '';
  }

  async onSubmit(): Promise<void> {
    this.submitForm(this.siteForm, ['sites', 'clients'], 'site');
  }

  async saveSite() {
    this.siteForm.get('site_id')?.setValue(this.siteId);
    const site = { ...this.siteForm.value } as ISite;
    site.client_id = +site.client_id;
    this.store
      .select(selectClientById(site.client_id))
      .pipe(
        take(1),
        withLatestFrom(
          this.store.select(selectSiteById(this.siteId)),
          this.store.select(selectClients)
        )
      )
      .subscribe(([newClientFromForm, storeSite, storeClients]) => {
        const oldClientFromStore = storeClients.find((client) =>
          client.site_ids.includes(storeSite?.site_id)
        )!;
        const clientItem = storeClients.find(
          (client: IClient) => client.client_id === site.client_id
        );
        const siteWithClient = clientItem ? { ...site, client: clientItem } : site;
        this.store.dispatch(
          SitesNgrxActions.updateSite({
            isEdit: this.editMode,
            site: siteWithClient,
            oldClient: oldClientFromStore,
            newClient: newClientFromForm
          })
        );
      });
  }

  override resetForm(): void {}

  onSelectClient(event: any) {
    const clientId = event.target.value;
    if (clientId !== '') {
      this.siteForm.get('name')?.enable();
      this.siteForm.get('address1')?.enable();
      this.siteForm.get('address2')?.enable();
      this.siteForm.get('city')?.enable();
      this.siteForm.get('state')?.enable();
      this.siteForm.get('zip_code')?.enable();
    } else {
      this.siteForm.get('name')?.disable();
      this.siteForm.get('address1')?.disable();
      this.siteForm.get('address2')?.disable();
      this.siteForm.get('city')?.disable();
      this.siteForm.get('state')?.disable();
      this.siteForm.get('zip_code')?.disable();
    }
  }

  onClickReset() {
    this.submitted = false;
    if (this.editMode) {
      this.store
        .select(selectSiteById(this.siteId))
        .pipe(take(1))
        .subscribe((storeSiteData) => {
          if (storeSiteData) {
            this.siteForm.reset();
          }
          this.siteForm.patchValue(storeSiteData, { emitEvent: false });
        });
    } else {
      this.siteForm.reset();
    }
  }

  constructor() {
    super();
    this.clients$ = this.store.select(selectClients).pipe(takeUntil(this.destroy$));
  }

  ngOnInit(): void {
    this.siteId = Date.now();
    this.editMode = false;

    const siteId = this.route.snapshot.paramMap.get('id');
    if (siteId) {
      this.siteId = +siteId;
      this.editMode = true;
      this.headerData.data.headerTitle = 'Edit Site';
    }

    this.siteForm = this.fb.group({
      site_id: this.siteId,
      name: [{ value: '', disabled: this.editMode ? false : true }],
      address1: [{ value: '', disabled: this.editMode ? false : true }],
      address2: [{ value: '', disabled: this.editMode ? false : true }],
      city: [{ value: '', disabled: this.editMode ? false : true }],
      state: [{ value: '', disabled: this.editMode ? false : true }],
      zip_code: [{ value: '', disabled: this.editMode ? false : true }],
      client_id: [''],
      job_id: [{ value: '', disabled: this.editMode ? false : true }]
    });

    this.store.dispatch(CoreDataActions.loadAllData({ refresh: false }));

    this.site$ = this.store.select(selectSiteById(this.siteId));
    this.clients$ = this.store.select(selectClients).pipe(takeUntil(this.destroy$));

    this.site$.subscribe((siteData: ISite) => {
      if (this.editMode) {
        if (siteData) {
          this.siteForm.patchValue(siteData, { emitEvent: false });
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
