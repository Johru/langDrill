import {useSyncExternalStore} from 'react';
import {getLocale,subscribeLocale} from './i18n';
export const useLocale=()=>useSyncExternalStore(subscribeLocale,getLocale,()=> 'cs' as const);
