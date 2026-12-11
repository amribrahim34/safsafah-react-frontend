import { isValidEgyptianMobile } from '@/lib/phone';
import { getFixedT } from '@/lib/i18n-helpers';

export interface OrderFieldErrors {
  name?: string;
  phone?: string;
  address?: string;
}

interface OrderFieldValues {
  name: string;
  phone: string;
  address: string;
}

/** Checks the three required order fields and returns a localized message for each problem. */
export function validateOrderFields(values: OrderFieldValues, lang: string): OrderFieldErrors {
  const t = getFixedT(lang, 'landingShared');
  const errors: OrderFieldErrors = {};
  const name = values.name.trim();
  const phone = values.phone.trim();
  const address = values.address.trim();

  if (!name) {
    errors.name = t('validateOrderFields.nameRequired');
  } else if (name.length < 3) {
    errors.name = t('validateOrderFields.nameTooShort');
  }

  if (!phone) {
    errors.phone = t('validateOrderFields.phoneRequired');
  } else if (!isValidEgyptianMobile(phone)) {
    // Arabic digits and +20 are accepted, so the number really is wrong if we get here.
    errors.phone = t('validateOrderFields.phoneInvalid');
  }

  if (!address) {
    errors.address = t('validateOrderFields.addressRequired');
  } else if (address.length < 5) {
    errors.address = t('validateOrderFields.addressTooShort');
  }

  return errors;
}
