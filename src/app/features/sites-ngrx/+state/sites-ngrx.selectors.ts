import { createSelector } from '@ngrx/store';
import { ISite } from '../../../model/models';
import { selectSites } from '../../../core/+state/core.selectors';

export const selectSiteById = (id: number) =>
  createSelector(selectSites, (sites) => sites.find((site: ISite) => site.site_id === id)!);
