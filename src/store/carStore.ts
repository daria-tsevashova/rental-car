"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { Car, FilterParams } from "@/types/car";
import { getBrands, getCarById, getCars } from "@/services/carService";

interface CarStore {
  cars: Car[];
  brands: string[];
  selectedCar: Car | null;
  filters: FilterParams;
  favorites: string[];
  totalCars: number;
  page: number;
  totalPages: number;
  limit: number;
  loading: boolean;
  loadingCar: boolean;
  error: string | null;
  carError: string | null;
  setFilters: (filters: Partial<FilterParams>) => void;
  resetFilters: () => void;
  fetchBrands: () => Promise<void>;
  fetchCars: () => Promise<void>;
  loadMoreCars: () => Promise<void>;
  applyFilters: () => Promise<void>;
  syncLimitWithViewport: () => Promise<void>;
  fetchSingleCar: (id: string) => Promise<void>;
  clearSelectedCar: () => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
}

const initialFilters: FilterParams = {
  brand: "",
  rentalPrice: "",
  minMileage: "",
  maxMileage: "",
};

const DESKTOP_CARS_BATCH_SIZE = 8;
const MOBILE_CARS_BATCH_SIZE = 8;
const TABLET_CARS_BATCH_SIZE = 9;

function getCarsBatchSize() {
  if (typeof window !== "undefined" && window.innerWidth <= 960) {
    return MOBILE_CARS_BATCH_SIZE;
  }

  if (typeof window !== "undefined" && window.innerWidth <= 1200) {
    return TABLET_CARS_BATCH_SIZE;
  }

  return DESKTOP_CARS_BATCH_SIZE;
}

export const useCarStore = create<CarStore>()(
  persist(
    (set, get) => ({
      cars: [],
      brands: [],
      selectedCar: null,
      filters: initialFilters,
      favorites: [],
      totalCars: 0,
      page: 1,
      totalPages: 1,
      limit: getCarsBatchSize(),
      loading: false,
      loadingCar: false,
      error: null,
      carError: null,

      setFilters: (filters) => {
        set((state) => ({
          filters: {
            ...state.filters,
            ...filters,
          },
        }));
      },

      resetFilters: () => {
        set({ filters: initialFilters });
      },

      fetchBrands: async () => {
        if (get().brands.length) return;

        try {
          const brands = await getBrands();
          set({ brands });
        } catch {
          set({ error: "Failed to load brands" });
        }
      },

      fetchCars: async () => {
        const { filters, limit, loading } = get();

        if (loading) {
          return;
        }

        set({ loading: true, error: null });

        try {
          const response = await getCars({
            page: 1,
            limit,
            brand: filters.brand || undefined,
            rentalPrice: filters.rentalPrice || undefined,
            minMileage: filters.minMileage
              ? Number(filters.minMileage)
              : undefined,
            maxMileage: filters.maxMileage
              ? Number(filters.maxMileage)
              : undefined,
          });

          set({
            cars: response.cars,
            totalCars: response.totalCars,
            page: response.page,
            totalPages: response.totalPages,
            loading: false,
          });
        } catch {
          set({ loading: false, error: "Failed to load cars" });
        }
      },

      loadMoreCars: async () => {
        const { filters, limit, loading, totalCars } = get();
        const batchSize = getCarsBatchSize();

        if (loading || limit >= totalCars) {
          return;
        }

        const nextLimit = limit + batchSize;

        set({ loading: true, error: null });

        try {
          const response = await getCars({
            page: 1,
            limit: nextLimit,
            brand: filters.brand || undefined,
            rentalPrice: filters.rentalPrice || undefined,
            minMileage: filters.minMileage
              ? Number(filters.minMileage)
              : undefined,
            maxMileage: filters.maxMileage
              ? Number(filters.maxMileage)
              : undefined,
          });

          set({
            cars: response.cars,
            totalCars: response.totalCars,
            limit: nextLimit,
            page: response.page,
            totalPages: response.totalPages,
            loading: false,
          });
        } catch {
          set({ loading: false, error: "Failed to load cars" });
        }
      },

      applyFilters: async () => {
        const batchSize = getCarsBatchSize();

        // Reset current cards before requesting filtered data from backend.
        set({
          cars: [],
          totalCars: 0,
          page: 1,
          totalPages: 1,
          limit: batchSize,
        });
        await get().fetchCars();
      },

      syncLimitWithViewport: async () => {
        const { limit, loading } = get();
        const batchSize = getCarsBatchSize();

        if (loading || limit === batchSize) {
          return;
        }

        set({
          cars: [],
          totalCars: 0,
          page: 1,
          totalPages: 1,
          limit: batchSize,
        });

        await get().fetchCars();
      },

      fetchSingleCar: async (id) => {
        set({ loadingCar: true, carError: null, selectedCar: null });

        try {
          const selectedCar = await getCarById(id);
          set({ selectedCar, loadingCar: false });
        } catch {
          set({ loadingCar: false, carError: "Failed to load car details" });
        }
      },

      clearSelectedCar: () => {
        set({ selectedCar: null, carError: null });
      },

      toggleFavorite: (id) => {
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((favoriteId) => favoriteId !== id)
            : [...state.favorites, id],
        }));
      },

      isFavorite: (id) => get().favorites.includes(id),
    }),
    {
      name: "rental-car-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        favorites: state.favorites,
      }),
    },
  ),
);
