import { BRAND } from '@/content/brand';

export async function createThemedSwal(isRtl = false) {
  const { default: Swal } = await import('sweetalert2');
  return Swal.mixin({
    confirmButtonColor: BRAND.primary,
    cancelButtonColor: '#9ca3af',
    didOpen: (popup) => {
      popup.style.fontFamily = 'var(--font-cairo), sans-serif';
      if (isRtl) popup.style.direction = 'rtl';
    },
  });
}

export function showProductToast(message: string, isRtl = false) {
  void import('sweetalert2').then(({ default: Swal }) => {
    Swal.mixin({
      toast: true,
      position: isRtl ? 'top-start' : 'top-end',
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true,
      didOpen: (popup) => {
        popup.style.fontFamily = 'var(--font-cairo), sans-serif';
        if (isRtl) popup.style.direction = 'rtl';
      },
    }).fire({ icon: 'success', title: message });
  });
}
