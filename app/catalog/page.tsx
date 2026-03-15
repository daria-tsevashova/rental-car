"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import CarCard from "@/components/CarCard/CarCard";
import { useCarStore } from "@/store/carStore";
import styles from "./page.module.css";

type SelectOption = {
  value: string;
  label: string;
};

const PRICE_OPTIONS = [
  "30",
  "40",
  "50",
  "60",
  "70",
  "80",
  "90",
  "100",
  "110",
  "120",
];

function CatalogSelect({
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const selectedOption = options.find((option) => option.value === value);

  return (
    <div className={styles.filterField} ref={rootRef}>
      <span className={styles.filterLabel}>{label}</span>

      <button
        type="button"
        className={`${styles.selectTrigger} ${isOpen ? styles.selectTriggerOpen : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span
          className={
            selectedOption ? styles.selectValue : styles.selectPlaceholder
          }
        >
          {selectedOption?.label ?? placeholder}
        </span>
        <span
          className={`${styles.selectIcon} ${isOpen ? styles.selectIconOpen : ""}`}
          aria-hidden="true"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {isOpen && (
        <div className={styles.dropdownMenu} role="listbox" aria-label={label}>
          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`${styles.dropdownOption} ${isSelected ? styles.dropdownOptionSelected : ""}`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  const hasInitialized = useRef(false);
  const cars = useCarStore((state) => state.cars);
  const brands = useCarStore((state) => state.brands);
  const filters = useCarStore((state) => state.filters);
  const favorites = useCarStore((state) => state.favorites);
  const totalCars = useCarStore((state) => state.totalCars);
  const loading = useCarStore((state) => state.loading);
  const error = useCarStore((state) => state.error);

  const setFilters = useCarStore((state) => state.setFilters);
  const fetchBrands = useCarStore((state) => state.fetchBrands);
  const fetchCars = useCarStore((state) => state.fetchCars);
  const loadMoreCars = useCarStore((state) => state.loadMoreCars);
  const applyFilters = useCarStore((state) => state.applyFilters);
  const syncLimitWithViewport = useCarStore(
    (state) => state.syncLimitWithViewport,
  );
  const toggleFavorite = useCarStore((state) => state.toggleFavorite);

  useEffect(() => {
    if (hasInitialized.current) {
      return;
    }

    hasInitialized.current = true;
    void fetchBrands();
    void fetchCars();
  }, [fetchBrands, fetchCars]);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const handleResize = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        void syncLimitWithViewport();
      }, 150);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [syncLimitWithViewport]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await applyFilters();
  };

  const brandOptions = brands.map((brand) => ({
    value: brand,
    label: brand,
  }));

  const priceOptions = PRICE_OPTIONS.map((price) => ({
    value: price,
    label: `To $${price}`,
  }));

  return (
    <section className={styles.wrapper}>
      <div className="container">
        <form className={styles.filters} onSubmit={handleSubmit}>
          <CatalogSelect
            label="Car brand"
            placeholder="Choose a brand"
            value={filters.brand}
            options={brandOptions}
            onChange={(nextValue) => setFilters({ brand: nextValue })}
          />

          <CatalogSelect
            label="Price / 1 hour"
            placeholder="Choose a price"
            value={filters.rentalPrice}
            options={priceOptions}
            onChange={(nextValue) => setFilters({ rentalPrice: nextValue })}
          />

          <label>
            Car mileage / km
            <div className={styles.mileageGroup}>
              <input
                type="number"
                min={0}
                placeholder="From"
                value={filters.minMileage}
                onChange={(event) =>
                  setFilters({ minMileage: event.target.value })
                }
                className={styles.mileageFrom}
              />
              <input
                type="number"
                min={0}
                placeholder="To"
                value={filters.maxMileage}
                onChange={(event) =>
                  setFilters({ maxMileage: event.target.value })
                }
                className={styles.mileageTo}
              />
            </div>
          </label>

          <button type="submit" className={styles.searchBtn}>
            Search
          </button>
        </form>

        {error && <p className={styles.error}>{error}</p>}

        {!loading && !cars.length && !error && (
          <p className={styles.empty}>No cars found for selected filters.</p>
        )}

        <div className={styles.grid}>
          {cars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              favorite={favorites.includes(car.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>

        {loading && <p className={styles.loader}>Loading...</p>}

        {!loading && cars.length < totalCars && (
          <div className={styles.moreWrap}>
            <button
              type="button"
              className={styles.moreBtn}
              disabled={loading}
              onClick={() => void loadMoreCars()}
            >
              {loading ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
