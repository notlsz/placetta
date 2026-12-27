/** Where this website begins, whichever folder of it a page is in, and the address people should share: nothing if other people cannot get to it. */
export const ROOT = new URL('..', import.meta.url).href;
export const base = () => document.documentElement.dataset.home ?? (/^https?:/.test(location.protocol) && !('live' in document.documentElement.dataset) ? ROOT.replace(/\/$/, '') : '');
/** The address of a day somebody passes on: a short one for a prepared job or one the cloud has kept, otherwise all of it stands behind the #. `what` is only the name of a job, and its sheet is made when somebody opens the page. */
export const passed = cc => ({ id = '', code = '', what = '' } = {}) => what ? `${base()}/${cc}/#what=${encodeURIComponent(what)}` : id.includes('/') ? `${base()}/${id.replace('/', '/job/')}/` : id ? `${base()}/j/${id}` : `${base()}/${cc}/job/${code ? `#${code}` : ''}`;
