import { isValidEgyptianMobile } from '@/lib/phone';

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
export function validateOrderFields(values: OrderFieldValues, isAr: boolean): OrderFieldErrors {
  const errors: OrderFieldErrors = {};
  const name = values.name.trim();
  const phone = values.phone.trim();
  const address = values.address.trim();

  if (!name) {
    errors.name = isAr ? 'الاسم الكامل مطلوب' : 'Full name is required';
  } else if (name.length < 3) {
    errors.name = isAr ? 'يرجى إدخال الاسم كاملاً (3 أحرف على الأقل)' : 'Name must be at least 3 characters';
  }

  if (!phone) {
    errors.phone = isAr ? 'رقم الهاتف مطلوب' : 'Phone number is required';
  } else if (!isValidEgyptianMobile(phone)) {
    // Arabic digits and +20 are accepted, so the number really is wrong if we get here.
    errors.phone = isAr
      ? 'رقم الهاتف غير صحيح — اكتبي 11 رقمًا يبدأ بـ 010 أو 011 أو 012 أو 015'
      : 'Invalid number — enter 11 digits starting with 010, 011, 012, or 015';
  }

  if (!address) {
    errors.address = isAr ? 'العنوان مطلوب' : 'Address is required';
  } else if (address.length < 5) {
    errors.address = isAr ? 'يرجى كتابة عنوانك بشكل أوضح' : 'Please enter a more complete address';
  }

  return errors;
}
