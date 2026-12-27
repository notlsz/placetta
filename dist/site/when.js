import { t } from '../web/lib.js';
export const whatOf = o => o.what || t(`q.w.${o.kind ?? 'meet'}`);
