import { useState } from "react";
import { isValidEgyptianMobile } from "@/lib/phone";
import { getFixedT } from '@/lib/i18n-helpers';

/**
 * Custom hook for checkout form validation
 */
type CheckoutField = "fullName" | "mobile" | "address";

export function useCheckoutValidation(lang: string) {
  const t = getFixedT(lang, 'common');
  const [fieldErrors, setFieldErrors] = useState<Record<CheckoutField, string>>({
    fullName: "",
    mobile: "",
    address: "",
  });

  // Accepts 01XXXXXXXXX as well as Arabic digits and +20 / 0020 forms (see lib/phone.ts).
  const validateEgyptianMobile = (number: string) => isValidEgyptianMobile(number);

  // Validate individual fields
  const validateField = (field: string, value: string): string => {
    switch (field) {
      case "fullName":
        if (!value.trim()) {
          return t('useCheckoutValidation.nameIsRequired');
        }
        if (value.trim().length < 2) {
          return t('useCheckoutValidation.nameMustBeAtLeast');
        }
        return "";

      case "mobile":
        if (!value.trim()) {
          return t('useCheckoutValidation.mobileNumberIsRequired');
        }
        if (!validateEgyptianMobile(value)) {
          return t('useCheckoutValidation.invalidMobileNumberMustStart');
        }
        return "";

      case "address":
        if (!value.trim()) {
          return t('useCheckoutValidation.addressIsRequired');
        }
        if (value.trim().length < 8) {
          return t('useCheckoutValidation.addressTooShortPleaseEnter');
        }
        return "";

      default:
        return "";
    }
  };

  const getValidationError = (fullName: string, mobile: string, address: string): string => {
    const fullNameError = validateField("fullName", fullName);
    if (fullNameError) return fullNameError;

    const mobileError = validateField("mobile", mobile);
    if (mobileError) return mobileError;

    const addressError = validateField("address", address);
    if (addressError) return addressError;

    return "";
  };

  const isFormValid = (fullName: string, mobile: string, address: string): boolean => {
    return (
      fullName.trim().length >= 2 &&
      validateEgyptianMobile(mobile) &&
      address.trim().length >= 8
    );
  };

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const setFieldError = (field: string, error: string) => {
    setFieldErrors((prev) => ({ ...prev, [field]: error }));
  };

  return {
    fieldErrors,
    validateField,
    getValidationError,
    isFormValid,
    clearFieldError,
    setFieldError,
  };
}
