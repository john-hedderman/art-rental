import { createReducer, on } from '@ngrx/store';

import { initialState } from './core-state';
import { CoreDataActions } from './core.actions';
import * as Const from '../../constants';
import { ArtActions } from '../../features/art-store-page/+state/art-store.actions';
import { ArtistActions } from '../../features/artists-ngrx/+state/artists-ngrx.actions';
import { TagsNgrxActions } from '../../features/admin/tags-ngrx/+state/tags-ngrx.actions';
import { ClientsNgrxActions } from '../../features/clients-ngrx/+state/clients-ngrx.actions';
import { ContactsNgrxActions } from '../../features/contacts-ngrx/+state/contacts-ngrx.actions';
import { SitesNgrxActions } from '../../features/sites-ngrx/+state/sites-ngrx.actions';

export const artRentalReducer = createReducer(
  initialState,

  /***************/
  /*             */
  /*  DATA LOAD  */
  /*             */
  /***************/

  on(
    CoreDataActions.loadAllData,
    CoreDataActions.loadArt,
    CoreDataActions.loadArtists,
    CoreDataActions.loadJobs,
    (state) => ({
      ...state,
      loading: true,
      error: null
    })
  ),
  on(CoreDataActions.loadAllDataSuccess, (state, { data }) => ({
    ...state,
    data,
    loading: false,
    loaded: true,
    error: null
  })),
  on(CoreDataActions.loadArtistsSuccess, (state, { artistItems }) => ({
    ...state,
    data: { ...state.data, artists: [...artistItems] },
    loading: false,
    loaded: true,
    opStatus: null,
    error: null
  })),
  on(CoreDataActions.loadJobsSuccess, (state, { jobItems }) => ({
    ...state,
    data: { ...state.data, jobs: [...jobItems] },
    loading: false,
    loaded: true,
    opStatus: null,
    error: null
  })),

  /*********************/
  /*                   */
  /*  GENERAL ACTIONS  */
  /*                   */
  /*********************/

  on(CoreDataActions.generalFailure, (state, { errorMessage }) => ({
    ...state,
    loading: false,
    loaded: true,
    opStatus: Const.FAILURE,
    error: errorMessage
  })),
  on(CoreDataActions.clearOpStatus, (state) => ({
    ...state,
    opStatus: null
  })),

  /******************/
  /*                */
  /*  ADD/EDIT ART  */
  /*                */
  /******************/

  on(ArtActions.addOrEditArt, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ArtActions.addArtSuccess, (state, { artItem, oldJobItem, newJobItem }) => ({
    ...state,
    data: { ...state.data, art: [...state.data.art, artItem] },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(ArtActions.editArtSuccess, (state, { artItem, oldJobItem, newJobItem }) => ({
    ...state,
    data: {
      ...state.data,
      art: [...state.data.art.filter((art) => art.art_id !== artItem.art_id), artItem]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(ArtActions.editArtUpdateOldJobSuccess, (state, { artItem, oldJobItem, newJobItem }) => ({
    ...state,
    data: {
      ...state.data,
      jobs: [...state.data.jobs.filter((job) => job.job_id !== oldJobItem.job_id), oldJobItem]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(ArtActions.addOrEditArtUpdateNewJobSuccess, (state, { oldJobItem, newJobItem }) => ({
    ...state,
    data: {
      ...state.data,
      jobs: [...state.data.jobs.filter((job) => job.job_id !== newJobItem.job_id), newJobItem]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /****************/
  /*              */
  /*  DELETE ART  */
  /*              */
  /****************/

  on(ArtActions.deleteArt, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(ArtActions.deleteArtSuccess, (state, { job, artId, result }) => ({
    ...state,
    data: {
      ...state.data,
      art: state.data.art.filter((artItem) => artItem.art_id !== artId)
    },
    opStatus: result,
    error: null
  })),
  on(ArtActions.deleteArtUpdateJobSuccess, (state, { job, result }) => ({
    ...state,
    data: {
      ...state.data,
      jobs: [...state.data.jobs.filter((jobItem) => jobItem.job_id !== job.job_id), job]
    },
    opStatus: Const.SUCCESS,
    error: null
  })),

  /*********************/
  /*                   */
  /*  ADD/EDIT ARTIST  */
  /*                   */
  /*********************/

  on(ArtistActions.addOrEditArtist, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ArtistActions.addArtistSuccess, (state, { artist }) => ({
    ...state,
    data: { ...state.data, artists: [...state.data.artists, artist] },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(ArtistActions.editArtistSuccess, (state, { artist }) => ({
    ...state,
    data: {
      ...state.data,
      artists: [
        ...state.data.artists.filter((artistItem) => artistItem.artist_id !== artist.artist_id),
        artist
      ]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /*******************/
  /*                 */
  /*  DELETE ARTIST  */
  /*                 */
  /*******************/

  on(ArtistActions.deleteArtist, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(ArtistActions.deleteArtistSuccess, (state, { artist, tags }) => ({
    ...state,
    data: {
      ...state.data,
      artists: state.data.artists.filter((artistItem) => artistItem.artist_id !== artist.artist_id)
    },
    error: null
  })),
  on(ArtistActions.deleteArtistUpdateTagsSuccess, (state, { artist, tags }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [
        ...state.data.tags.filter((tagItem) => {
          let result = false;
          for (const tag of tags) {
            if (tag.tag_id !== tagItem.tag_id) {
              result = true;
              break;
            }
          }
          return result;
        }),
        ...tags
      ]
    },
    opStatus: Const.SUCCESS,
    error: null
  })),

  /************************/
  /*                      */
  /*  UPDATE CLIENT FORM  */
  /*                      */
  /************************/

  on(ClientsNgrxActions.updateClientFormData, (state, { clientData, contactsData }) => ({
    ...state,
    data: {
      ...state.data,
      clients: [
        ...state.data.clients.filter((clientItem) => clientItem.client_id !== clientData.client_id),
        clientData
      ],
      contacts: [...contactsData]
    }
  })),

  /*********************/
  /*                   */
  /*  ADD/EDIT CLIENT  */
  /*                   */
  /*********************/

  on(ClientsNgrxActions.updateClient, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(ClientsNgrxActions.updateClientSuccess, (state, { client }) => ({
    ...state,
    data: {
      ...state.data,
      clients: [
        ...state.data.clients.filter((clientItem) => clientItem.client_id !== client.client_id),
        client
      ]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(ClientsNgrxActions.updateClientDeleteContactsSuccess, (state, { client, contacts }) => ({
    ...state,
    data: {
      ...state.data,
      contacts: state.data.contacts.filter(
        (contactItem) => contactItem.client_id !== client.client_id
      )
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(ClientsNgrxActions.updateClientAddContactsSuccess, (state, { client, contacts }) => ({
    ...state,
    data: {
      ...state.data,
      contacts: [...contacts]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /*******************/
  /*                 */
  /*  DELETE CLIENT  */
  /*                 */
  /*******************/

  on(ClientsNgrxActions.deleteClient, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(ClientsNgrxActions.deleteClientSuccess, (state, { client }) => ({
    ...state,
    data: {
      ...state.data,
      clients: state.data.clients.filter((clientItem) => clientItem.client_id !== client.client_id)
    },
    error: null
  })),
  on(ClientsNgrxActions.deleteClientDeleteContactsSuccess, (state, { client, contacts }) => ({
    ...state,
    data: {
      ...state.data,
      contacts: state.data.contacts.filter(
        (contactItem) => !client.contact_ids.includes(contactItem.contact_id)
      )
    },
    error: null
  })),
  on(ClientsNgrxActions.deleteClientDeleteJobsSuccess, (state, { client, jobs }) => ({
    ...state,
    data: {
      ...state.data,
      jobs: state.data.jobs.filter((jobItem) => !client.job_ids.includes(jobItem.job_id))
    },
    error: null
  })),
  on(ClientsNgrxActions.deleteClientDeleteSitesSuccess, (state, { client, sites }) => ({
    ...state,
    data: {
      ...state.data,
      sites: state.data.sites.filter((siteItem) => !client.site_ids.includes(siteItem.site_id))
    },
    error: null
  })),

  /**********************/
  /*                    */
  /*  ADD/EDIT CONTACT  */
  /*                    */
  /**********************/

  on(ContactsNgrxActions.updateContact, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(ContactsNgrxActions.updateContactSuccess, (state, { contact }) => ({
    ...state,
    data: {
      ...state.data,
      contacts: [
        ...state.data.contacts.filter(
          (contactItem) => contactItem.contact_id !== contact.contact_id
        ),
        contact
      ]
    }
  })),
  on(ContactsNgrxActions.updateContactUpdateClientSuccess, (state, { client }) => ({
    ...state,
    data: {
      ...state.data,
      clients: [
        ...state.data.clients.filter((clientItem) => clientItem.client_id !== client.client_id),
        client
      ]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /********************/
  /*                  */
  /*  DELETE CONTACT  */
  /*                  */
  /********************/

  on(ContactsNgrxActions.deleteContact, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(ContactsNgrxActions.deleteContactSuccess, (state, { contact }) => ({
    ...state,
    data: {
      ...state.data,
      contacts: state.data.contacts.filter(
        (contactItem) => contactItem.contact_id !== contact.contact_id
      )
    }
  })),
  on(ContactsNgrxActions.deleteContactUpdateClientSuccess, (state, { client }) => ({
    ...state,
    data: {
      ...state.data,
      clients: [
        ...state.data.clients.filter((clientItem) => clientItem.client_id !== client.client_id),
        client
      ]
    },
    opStatus: Const.SUCCESS,
    error: null
  })),

  /*******************/
  /*                 */
  /*  ADD/EDIT SITE  */
  /*                 */
  /*******************/

  on(SitesNgrxActions.updateSite, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(SitesNgrxActions.updateSiteSuccess, (state, { site }) => ({
    ...state,
    data: {
      ...state.data,
      sites: [...state.data.sites.filter((siteItem) => siteItem.site_id !== site.site_id), site]
    }
  })),
  on(SitesNgrxActions.updateSiteUpdateClientSuccess, (state, { client }) => ({
    ...state,
    data: {
      ...state.data,
      clients: [
        ...state.data.clients.filter((clientItem) => clientItem.client_id !== client.client_id),
        client
      ]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /*****************/
  /*               */
  /*  DELETE SITE  */
  /*               */
  /*****************/

  on(SitesNgrxActions.deleteSite, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(SitesNgrxActions.deleteSiteSuccess, (state, { site }) => ({
    ...state,
    data: {
      ...state.data,
      sites: state.data.sites.filter((siteItem) => siteItem.site_id !== site.site_id)
    }
  })),
  on(SitesNgrxActions.deleteSiteUpdateClientSuccess, (state, { client }) => ({
    ...state,
    data: {
      ...state.data,
      clients: [
        ...state.data.clients.filter((clientItem) => clientItem.client_id !== client.client_id),
        client
      ]
    },
    opStatus: Const.SUCCESS,
    error: null
  })),

  /*********************/
  /*                   */
  /*  ADD/DELETE TAGS  */
  /*                   */
  /*********************/

  on(TagsNgrxActions.addTag, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(TagsNgrxActions.addTagSuccess, (state, { tag }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [...state.data.tags, tag]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  on(TagsNgrxActions.deleteTag, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(TagsNgrxActions.deleteTagSuccess, (state, { tag }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [...state.data.tags.filter((tagItem) => tagItem.tag_id !== tag.tag_id)]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(TagsNgrxActions.deleteTagUpdateArtSuccess, (state, { tag, art }) => ({
    ...state,
    data: {
      ...state.data,
      art: state.data.art.map((artItem) => {
        const match = art.find((pieceOfArt) => pieceOfArt.art_id === artItem.art_id);
        return match ? match : artItem;
      })
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(TagsNgrxActions.deleteTagUpdateArtistsSuccess, (state, { tag, artists }) => ({
    ...state,
    data: {
      ...state.data,
      artists: state.data.artists.map((artistItem) => {
        const match = artists.find((artist) => artist.artist_id === artistItem.artist_id);
        return match ? match : artistItem;
      })
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /***************************/
  /*                         */
  /*  UN/ASSIGN TAGS TO ART  */
  /*                         */
  /***************************/

  on(TagsNgrxActions.assignTagToArt, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(TagsNgrxActions.assignTagToArtSuccess, (state, { art, tag }) => ({
    ...state,
    data: {
      ...state.data,
      art: [...state.data.art.filter((artItem) => artItem.art_id !== art.art_id), art]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(TagsNgrxActions.assignTagToArtUpdateTag, (state, { art, tag }) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(TagsNgrxActions.assignTagToArtUpdateTagSuccess, (state, { tag }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [...state.data.tags.filter((tagItem) => tagItem.tag_id !== tag.tag_id), tag]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  on(TagsNgrxActions.removeTagFromArt, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(TagsNgrxActions.removeTagFromArtSuccess, (state, { art, tag }) => ({
    ...state,
    data: {
      ...state.data,
      art: [...state.data.art.filter((artItem) => artItem.art_id !== art.art_id), art]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(TagsNgrxActions.removeTagFromArtUpdateTag, (state, { art, tag }) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(TagsNgrxActions.removeTagFromArtUpdateTagSuccess, (state, { art, tag }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [...state.data.tags.filter((tagItem) => tagItem.tag_id !== tag.tag_id), tag]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  /******************************/
  /*                            */
  /*  UN/ASSIGN TAGS TO ARTIST  */
  /*                            */
  /******************************/

  on(TagsNgrxActions.assignTagToArtist, (state) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(TagsNgrxActions.assignTagToArtistSuccess, (state, { artist, tag }) => ({
    ...state,
    data: {
      ...state.data,
      artists: [
        ...state.data.artists.filter((artistItem) => artistItem.artist_id !== artist.artist_id),
        artist
      ]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(TagsNgrxActions.assignTagToArtistUpdateTag, (state, { artist, tag }) => ({
    ...state,
    loading: true,
    opStatus: null,
    error: null
  })),
  on(TagsNgrxActions.assignTagToArtistUpdateTagSuccess, (state, { tag }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [...state.data.tags.filter((tagItem) => tagItem.tag_id !== tag.tag_id), tag]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),

  on(TagsNgrxActions.removeTagFromArtist, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(TagsNgrxActions.removeTagFromArtistSuccess, (state, { artist, tag }) => ({
    ...state,
    data: {
      ...state.data,
      artists: [
        ...state.data.artists.filter((artistItem) => artistItem.artist_id !== artist.artist_id),
        artist
      ]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  })),
  on(TagsNgrxActions.removeTagFromArtistUpdateTag, (state, { artist, tag }) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(TagsNgrxActions.removeTagFromArtistUpdateTagSuccess, (state, { artist, tag }) => ({
    ...state,
    data: {
      ...state.data,
      tags: [...state.data.tags.filter((tagItem) => tagItem.tag_id !== tag.tag_id), tag]
    },
    loading: false,
    opStatus: Const.SUCCESS,
    error: null
  }))
);
