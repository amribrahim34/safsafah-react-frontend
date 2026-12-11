import i18next from 'i18next';
import { baseOptions } from './i18n-resources';

/**
 * A plain i18next instance with no React binding, so it can be imported from server components
 * (react-i18next cannot be loaded there). Used through getFixedT in lib/i18n-helpers.
 */
const i18n = i18next.createInstance();
void i18n.init(baseOptions);

export default i18n;
