import { useState } from 'react';
import posthog from '@/lib/posthog-client';
import { useCheckoutValidation } from '@/hooks/useCheckoutValidation';
import type { User } from '@/types';
import type { AddressResponse } from '@/types/models/common';
import type { CheckoutFormData } from '../_components/CheckoutForm';

export type PaymentMethod = 'cod' | 'card' | 'wallet';

interface UseCheckoutFormParams {
  lang: 'ar' | 'en';
  user: User | null;
  isGuest: boolean;
  /** Called when validation fails, to show the summary message. */
  onInvalid: () => void;
}

/** The checkout form: its values, saved-address selection and validation. */
export function useCheckoutForm({ lang, user, isGuest, onInvalid }: UseCheckoutFormParams) {
  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: "",
    mobile: "",
    address: "",
    notes: "",
    coords: null,
    geoLabel: "",
  });
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [selectedAddressId, setSelectedAddressId] = useState<number | "new" | null>(null);

  // When the signed-in user loads (or changes), prefill their details and first saved address.
  // Done while rendering rather than in an effect, so the form never flashes empty.
  const [prefilledFor, setPrefilledFor] = useState<User | null>(null);
  if (user && user !== prefilledFor) {
    setPrefilledFor(user);
    setFormData((prev) => ({ ...prev, fullName: user.name || "", mobile: user.phone || "" }));

    // A saved address with no text would be sent without an address and rejected by the
    // server, and its text box is hidden. Offer the new-address form in that case.
    const firstAddress = user.addresses?.[0];
    if (firstAddress && (firstAddress.details || "").trim()) {
      setSelectedAddressId(firstAddress.id);
      setFormData((prev) => ({
        ...prev,
        address: firstAddress.details || "",
        notes: firstAddress.notes || "",
        coords: { lat: firstAddress.latitude, lng: firstAddress.longitude },
      }));
    } else {
      setSelectedAddressId("new");
    }
  }

  const handleAddressSelect = (address: AddressResponse | "new") => {
    if (address === "new" || !(address.details || "").trim()) {
      setSelectedAddressId("new");
      setFormData((prev) => ({
        ...prev,
        address: "",
        notes: "",
        coords: null,
        geoLabel: "",
      }));
    } else {
      setSelectedAddressId(address.id);
      setFormData((prev) => ({
        ...prev,
        address: address.details || "",
        notes: address.notes || "",
        coords: {
          lat: address.latitude,
          lng: address.longitude,
        },
      }));
    }
  };

  const {
    fieldErrors,
    validateField,
    clearFieldError,
    setFieldError,
  } = useCheckoutValidation(lang);

  const handleFieldChange = (field: string, value: string | { lat: number; lng: number } | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if ((fieldErrors as Record<string, string>)[field]) {
      clearFieldError(field);
    }
  };

  const handleFieldBlur = (field: string, value: string) => {
    const error = validateField(field, value);
    setFieldError(field, error);
  };

  const selectedSavedAddress =
    selectedAddressId && selectedAddressId !== "new"
      ? user?.addresses?.find((addr) => addr.id === selectedAddressId)
      : undefined;
  const resolvedAddress = (formData.address || selectedSavedAddress?.details || "").trim();
  const isUsingSavedAddress = Boolean(selectedSavedAddress && resolvedAddress);

  const hasFieldErrors = Object.values(fieldErrors as Record<string, string>).some(Boolean);

  /**
   * Checks every field at once and shows each problem next to its field, then moves focus to the
   * first one. Replaces a disabled button that gave no hint about what was missing.
   */
  const validateAll = (): boolean => {
    const errors: Record<"fullName" | "mobile" | "address", string> = {
      fullName: validateField("fullName", formData.fullName),
      mobile: validateField("mobile", formData.mobile),
      address: isUsingSavedAddress ? "" : validateField("address", formData.address),
    };
    (Object.keys(errors) as Array<keyof typeof errors>).forEach((key) => setFieldError(key, errors[key]));

    const firstInvalid = (Object.keys(errors) as Array<keyof typeof errors>).find((key) => errors[key]);
    if (!firstInvalid) return true;

    document.getElementById(`checkout-${firstInvalid}`)?.focus();
    onInvalid();
    posthog.capture('checkout_validation_failed', {
      fields: (Object.keys(errors) as Array<keyof typeof errors>).filter((key) => errors[key]),
      guest: isGuest,
    });
    return false;
  };

  return {
    formData,
    payment,
    setPayment,
    selectedAddressId,
    selectedSavedAddress,
    resolvedAddress,
    isUsingSavedAddress,
    fieldErrors,
    hasFieldErrors,
    handleFieldChange,
    handleFieldBlur,
    handleAddressSelect,
    validateAll,
  };
}
