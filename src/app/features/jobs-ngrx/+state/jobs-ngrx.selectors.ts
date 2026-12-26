import { createSelector } from '@ngrx/store';
import { IJob } from '../../../model/models';
import { selectJobs } from '../../../core/+state/core.selectors';

export const selectJobById = (id: number) =>
  createSelector(selectJobs, (jobs) => jobs.find((job: IJob) => job.job_id === id)!);
