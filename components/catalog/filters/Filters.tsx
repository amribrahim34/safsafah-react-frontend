'use client';

import React, { useState } from "react";
import FilterGroup from "./FilterGroup";
import PriceRangeSlider from "./PriceRangeSlider";
import SkinTypeFilter from "./SkinTypeFilter";
import SkinConcernFilter from "./SkinConcernFilter";
import type { CatalogFilterLists, FilterOption } from '@/types/api/catalog-filters.types';
import type { ProductType } from '@/types/models/product';
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

export interface FilterState {
  q: string;
  setQ: (query: string) => void;
  brandIds: number[];
  setBrandIds: (brandIds: number[]) => void;
  categoryIds: number[];
  setCategoryIds: (categoryIds: number[]) => void;
  onSale: boolean;
  setOnSale: (onSale: boolean) => void;
  price: [number, number];
  setPrice: (price: [number, number]) => void;
  tags: string[];
  setTags: (tags: string[]) => void;
  skinTypeIds: number[];
  setSkinTypeIds: (skinTypeIds: number[]) => void;
  skinConcernIds: number[];
  setSkinConcernIds: (skinConcernIds: number[]) => void;
  /** "" means all products. */
  productType: ProductType | '';
  setProductType: (productType: ProductType | '') => void;
  recommended: boolean;
  setRecommended: (recommended: boolean) => void;
  inStockOnly: boolean;
  setInStockOnly: (inStockOnly: boolean) => void;
}

interface BrandTokens {
  primary: string;
  dark: string;
  light: string;
}

interface FiltersProps {
  lang: string;
  brandTokens: BrandTokens;
  priceMin: number;
  priceMax: number;
  catalogFilters: CatalogFilterLists;
  state: FilterState;
}

export default function Filters({ lang, brandTokens, priceMin, priceMax, catalogFilters, state }: FiltersProps) {
  const {
    q, setQ,
    brandIds, setBrandIds,
    categoryIds, setCategoryIds,
    onSale, setOnSale,
    price, setPrice,
    skinTypeIds, setSkinTypeIds,
    skinConcernIds, setSkinConcernIds,
    productType, setProductType,
    recommended, setRecommended,
    inStockOnly, setInStockOnly,
  } = state;

  const [open, setOpen] = useState({
    availability: true, brand: true, category: true, price: true, sale: true, recommended: true, tags: false,
    productType: true, skinType: false, skinConcern: false, hairType: false, hairConcern: false,
  });
  const toggle = (k: keyof typeof open) => setOpen(o => ({ ...o, [k]: !o[k] }));

  const t = getFixedT(lang, 'catalog');

  const addOrRemove = (arr: number[], v: number, setter: (arr: number[]) => void) =>
    setter(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);


  // Flatten categories for display (parent + children), skipping children that also appear at the top level
  const getAllCategories = (categories: FilterOption[]): { cat: FilterOption; isChild: boolean; parentName?: string }[] => {
    const nestedChildIds = new Set<number>();
    categories.forEach(cat => {
      cat.children?.forEach(child => nestedChildIds.add(child.id));
    });

    const seenIds = new Set<number>();
    const result: { cat: FilterOption; isChild: boolean; parentName?: string }[] = [];
    categories.forEach(cat => {
      if (nestedChildIds.has(cat.id) || seenIds.has(cat.id)) return;
      seenIds.add(cat.id);
      result.push({ cat, isChild: false });
      cat.children?.forEach(child => {
        if (seenIds.has(child.id)) return;
        seenIds.add(child.id);
        result.push({ cat: child, isChild: true, parentName: localizedName(cat, lang) });
      });
    });
    return result;
  };

  const allCategories = getAllCategories(catalogFilters.categories);

  // Hair groups exist once the backend has hair types and concerns. Their ids share the skin
  // params (skinTypeIds / skinConcernIds), since both live in the same tables.
  const hairTypes = catalogFilters.hairTypes ?? [];
  const hairConcerns = catalogFilters.hairConcerns ?? [];
  const hasHairFilters = hairTypes.length > 0 || hairConcerns.length > 0;
  const productTypeOptions: { value: ProductType | ''; label: string }[] = [
    { value: '', label: t('filters.productTypeAll') },
    { value: 'skin', label: t('filters.productTypeSkin') },
    { value: 'hair', label: t('filters.productTypeHair') },
    { value: 'body', label: t('filters.productTypeBody') },
  ];

  /** Picking a hair option narrows the catalog to hair products, unless a product type was already chosen. */
  const withHairProductType = (setter: (ids: number[]) => void, hairOptions: FilterOption[]) =>
    (ids: number[]) => {
      setter(ids);
      if (!productType && ids.some((id) => hairOptions.some((option) => option.id === id))) {
        setProductType('hair');
      }
    };



  return (
    <div className="rounded-2xl border border-neutral-200 p-3 bg-white">
      <div className="font-bold text-lg mb-3">{t('filters.title')}</div>

      {/* Search */}
      <div className="mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0"
          placeholder={t('filters.search')}
        />
      </div>

      {/* Availability: first, so it is not buried under the long brand and category lists */}
      <FilterGroup title={t('filters.availability')} open={open.availability} onToggle={() => toggle("availability")}>
        <label className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-2 rounded transition-colors">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={e => setInStockOnly(e.target.checked)}
            className="rounded border-neutral-300 w-4 h-4 cursor-pointer"
            style={{ accentColor: brandTokens.primary }}
          />
          <span className="text-sm">{t('filters.onlyInStock')}</span>
        </label>
      </FilterGroup>

      {/* Brand */}
      {catalogFilters.brands.length > 0 && (
        <FilterGroup title={t('filters.brand')} open={open.brand} onToggle={() => toggle("brand")}>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {catalogFilters.brands.map(brand => (
              <label key={brand.id} className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-1 rounded transition-colors">
                <input
                  type="checkbox"
                  checked={brandIds.includes(brand.id)}
                  onChange={() => addOrRemove(brandIds, brand.id, setBrandIds)}
                  className="rounded border-neutral-300 w-4 h-4 cursor-pointer"
                  style={{ accentColor: brandTokens.primary }}
                />
                <span className="text-sm">{localizedName(brand, lang)}</span>
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Categories - Checkboxes with multiselect */}
      {allCategories.length > 0 && (
        <FilterGroup title={t('filters.category')} open={open.category} onToggle={() => toggle("category")}>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {allCategories.map(({ cat, isChild, parentName }) => (
              <label 
                key={cat.id} 
                className={`flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-1 rounded transition-colors ${isChild ? 'ms-4' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={categoryIds.includes(cat.id)}
                  onChange={() => addOrRemove(categoryIds, cat.id, setCategoryIds)}
                  className="rounded border-neutral-300 w-4 h-4 cursor-pointer"
                  style={{ accentColor: brandTokens.primary }}
                />
                <span className="text-sm">
                  {localizedName(cat, lang)}
                  {isChild && <span className="text-neutral-400 text-xs ms-1">({parentName})</span>}
                </span>
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Price Range Slider */}
      <FilterGroup title={t('filters.price')} open={open.price} onToggle={() => toggle("price")}>
        <PriceRangeSlider
          value={price}
          min={priceMin}
          max={priceMax}
          brandTokens={brandTokens}
          lang={lang}
          onChange={setPrice}
        />
      </FilterGroup>

      {/* On sale */}
      <FilterGroup title={t('filters.sale')} open={open.sale} onToggle={() => toggle("sale")}>
        <label className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-2 rounded transition-colors">
          <input
            type="checkbox"
            checked={onSale}
            onChange={e => setOnSale(e.target.checked)}
            className="rounded border-neutral-300 w-4 h-4 cursor-pointer"
            style={{ accentColor: brandTokens.primary }}
          />
          <span className="text-sm">{t('filters.onlyDiscounted')}</span>
        </label>
      </FilterGroup>

      {/* Recommended */}
      <FilterGroup title={t('filters.recommended')} open={open.recommended} onToggle={() => toggle("recommended")}>
        <label className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-2 rounded transition-colors">
          <input
            type="checkbox"
            checked={recommended}
            onChange={e => setRecommended(e.target.checked)}
            className="rounded border-neutral-300 w-4 h-4 cursor-pointer"
            style={{ accentColor: brandTokens.primary }}
          />
          <span className="text-sm">{t('filters.onlyRecommended')}</span>
        </label>
      </FilterGroup>

      {/* Product type: only worth offering once hair products are told apart from skin ones */}
      {hasHairFilters && (
        <FilterGroup title={t('filters.productType')} open={open.productType} onToggle={() => toggle("productType")}>
          <div role="radiogroup" aria-label={t('filters.productType')} className="space-y-1">
            {productTypeOptions.map(option => (
              <label key={option.value || 'all'} className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-1 rounded transition-colors">
                <input
                  type="radio"
                  name="catalog-product-type"
                  checked={productType === option.value}
                  onChange={() => setProductType(option.value)}
                  className="border-neutral-300 w-4 h-4 cursor-pointer"
                  style={{ accentColor: brandTokens.primary }}
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Skin Type */}
      {catalogFilters.skinTypes && catalogFilters.skinTypes.length > 0 && (
        <FilterGroup title={t('filters.skinType')} open={open.skinType} onToggle={() => toggle("skinType")}>
          <SkinTypeFilter
            skinTypes={catalogFilters.skinTypes}
            selectedIds={skinTypeIds}
            onSelectionChange={setSkinTypeIds}
            lang={lang}
            brandTokens={brandTokens}
          />
        </FilterGroup>
      )}

      {/* Skin Concern */}
      {catalogFilters.skinConcerns && catalogFilters.skinConcerns.length > 0 && (
        <FilterGroup title={t('filters.skinConcern')} open={open.skinConcern} onToggle={() => toggle("skinConcern")}>
          <SkinConcernFilter
            skinConcerns={catalogFilters.skinConcerns}
            selectedIds={skinConcernIds}
            onSelectionChange={setSkinConcernIds}
            lang={lang}
            brandTokens={brandTokens}
          />
        </FilterGroup>
      )}

      {/* Hair Type (filtered through skinTypeIds) */}
      {hairTypes.length > 0 && (
        <FilterGroup title={t('filters.hairType')} open={open.hairType} onToggle={() => toggle("hairType")}>
          <SkinTypeFilter
            skinTypes={hairTypes}
            selectedIds={skinTypeIds}
            onSelectionChange={withHairProductType(setSkinTypeIds, hairTypes)}
            lang={lang}
            brandTokens={brandTokens}
          />
        </FilterGroup>
      )}

      {/* Hair Concern (filtered through skinConcernIds) */}
      {hairConcerns.length > 0 && (
        <FilterGroup title={t('filters.hairConcern')} open={open.hairConcern} onToggle={() => toggle("hairConcern")}>
          <SkinConcernFilter
            skinConcerns={hairConcerns}
            selectedIds={skinConcernIds}
            onSelectionChange={withHairProductType(setSkinConcernIds, hairConcerns)}
            lang={lang}
            brandTokens={brandTokens}
          />
        </FilterGroup>
      )}
    </div>
  );
}
