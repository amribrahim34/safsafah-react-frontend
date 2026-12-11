'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ShoppingBag, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addLocalCartItem, addToCart } from '@/store/slices/cartsSlice';
import { localStorageManager } from '@/lib/localStorageManager';
import { pushAddToCart } from '@/lib/gtmPurchase';
import { showProductToast } from '@/lib/swal';
import type { SeoLandingRoutineStep } from '@/types/api/seo-landing.types';
import { intlLocaleFor } from '@/lib/locale-codes';

interface RoutineStepsCardProps {
  steps: SeoLandingRoutineStep[];
  entityName: string;
  locale: 'ar' | 'en';
}

export default function RoutineStepsCard({
  steps,
  entityName,
  locale,
}: RoutineStepsCardProps) {
  const orderedSteps = steps.slice(0, 3);
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const cart = useAppSelector((state) => state.cart.cart);
  const localItems = useAppSelector((state) => state.cart.localItems);
  const [isAddingAll, setIsAddingAll] = useState(false);

  if (orderedSteps.length === 0) return null;

  const isAr = locale === 'ar';
  const fmt = new Intl.NumberFormat(intlLocaleFor(isAr), {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  });

  const totalBundlePrice = orderedSteps.reduce(
    (sum, step) => sum + Number(step.product.finalPrice ?? step.product.price ?? 0),
    0,
  );

  const allInCart = orderedSteps.every(
    (step) =>
      cart?.items?.some((item) => item.productId === step.product.id) ||
      localItems.some((item) => item.productId === step.product.id),
  );

  const handleAddFullRoutine = async () => {
    if (isAddingAll || allInCart) return;
    setIsAddingAll(true);

    try {
      if (isAuthenticated) {
        for (const step of orderedSteps) {
          const alreadyInServerCart = cart?.items?.some(
            (item) => item.productId === step.product.id,
          );
          if (!alreadyInServerCart) {
            await dispatch(
              addToCart({ productId: step.product.id, quantity: 1 }),
            ).unwrap();
            pushAddToCart(step.product, 1);
          }
        }
      } else {
        const currentItems = localStorageManager.getCartItems();
        for (const step of orderedSteps) {
          const existing = currentItems.find((i) => i.productId === step.product.id);
          if (!existing) {
            currentItems.push({ productId: step.product.id, quantity: 1 });
            dispatch(addLocalCartItem(step.product.id));
            pushAddToCart(step.product, 1);
          }
        }
        localStorageManager.setCartItems(currentItems);
      }

      showProductToast(
        isAr ? 'تمت إضافة الروتين الكامل إلى السلة' : 'Full routine added to cart',
        isAr,
      );
    } catch {
      // Errors are captured in the cart slice
    } finally {
      setIsAddingAll(false);
    }
  };

  const StepArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <section
      className="mt-10 rounded-3xl border border-[#288880]/25 bg-[#FAF7F2] p-5 sm:p-7"
      aria-labelledby="routine-steps-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#007F75]/10 px-3 py-1 text-xs font-bold text-[#007F75] mb-2">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'روتين متكامل مقترح' : 'Curated 3-Step Routine'}</span>
          </span>
          <h2
            id="routine-steps-heading"
            className="text-xl sm:text-2xl font-extrabold text-[#2C2C2C]"
          >
            {isAr ? `روتين ${entityName} في ٣ خطوات` : `Recommended ${entityName} Routine`}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#8DA78A]/40 bg-white px-4 py-2.5 text-start">
          <div className="text-[11px] font-semibold text-neutral-500">
            {isAr ? 'إجمالي سعر الروتين' : 'Total Routine Price'}
          </div>
          <div className="text-lg sm:text-xl font-black text-[#007F75]">
            {fmt.format(totalBundlePrice)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {orderedSteps.map((step, index) => {
          const { product } = step;
          const stepLabel =
            (isAr ? step.stepLabelAr : step.stepLabelEn)?.trim() ||
            step.stepLabelEn ||
            step.stepLabelAr;
          const productName =
            (isAr ? product.nameAr : product.nameEn)?.trim() ||
            product.nameEn ||
            product.nameAr;
          const brandName =
            (isAr ? product.brand?.nameAr : product.brand?.nameEn)?.trim() ||
            product.brand?.nameEn ||
            product.brand?.nameAr;
          const productSlug =
            (isAr ? product.slugAr : product.slugEn)?.trim() ||
            (isAr ? product.slugEn : product.slugAr)?.trim() ||
            String(product.id);
          const productUrl = `/${locale}/product/${productSlug}`;
          const price = Number(product.finalPrice ?? product.price ?? 0);

          return (
            <div key={`routine-step-${step.stepNumber}-${product.id}`} className="relative flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#007F75]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#007F75] text-white text-xs">
                    {step.stepNumber || index + 1}
                  </span>
                  <span>
                    {isAr
                      ? `الخطوة ${step.stepNumber || index + 1}`
                      : `Step ${step.stepNumber || index + 1}`}
                    {stepLabel ? `: ${stepLabel}` : ''}
                  </span>
                </span>
                {index < orderedSteps.length - 1 && (
                  <StepArrow
                    className="hidden md:block h-4 w-4 text-[#8DA78A]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <Link
                href={productUrl}
                className="group flex flex-1 flex-col rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs transition-all hover:border-[#007F75] hover:shadow-md"
              >
                <div className="relative h-36 w-full mb-3 overflow-hidden rounded-xl bg-neutral-50">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={productName}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain p-2 transition-transform group-hover:scale-105"
                    />
                  ) : null}
                </div>

                {brandName && (
                  <div className="text-xs font-bold text-[#288880] truncate">
                    {brandName}
                  </div>
                )}

                <div className="mt-0.5 text-sm font-bold text-[#2C2C2C] line-clamp-2 group-hover:text-[#007F75]">
                  {productName}
                </div>

                <div className="mt-auto pt-3 text-base font-extrabold text-[#2C2C2C]">
                  {fmt.format(price)}
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* CTA Strip */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {allInCart ? (
          <Link
            href={`/${locale}/cart`}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#8DA78A] px-6 py-3 text-sm sm:text-base font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
          >
            <Check className="h-5 w-5" aria-hidden="true" />
            <span>
              {isAr ? 'الروتين في السلة — عرض السلة' : 'Routine in Cart — View Cart'}
            </span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddFullRoutine}
            disabled={isAddingAll}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#007F75] px-6 py-3 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#288880] transition-colors disabled:opacity-60"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <span>
              {isAddingAll
                ? isAr
                  ? 'جاري إضافة الروتين...'
                  : 'Adding Full Routine...'
                : isAr
                  ? `أضيفي الروتين الكامل للسلة (${fmt.format(totalBundlePrice)})`
                  : `Add Full Routine to Cart (${fmt.format(totalBundlePrice)})`}
            </span>
          </button>
        )}

        <Link
          href={`/${locale}/skin-quiz`}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#288880] bg-white px-5 py-3 text-sm font-bold text-[#007F75] hover:bg-[#007F75]/5 transition-colors"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>
            {isAr
              ? 'خذي اختبار البشرة لروتين مخصص'
              : 'Take the Skin Quiz for a Custom Routine'}
          </span>
        </Link>
      </div>
    </section>
  );
}
