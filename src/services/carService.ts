import axios from "axios";
import { Car, CarsResponse } from "@/types/car";

const api = axios.create({
  baseURL: "https://car-rental-api.goit.global",
  timeout: 10000,
});

export interface GetCarsParams {
  brand?: string;
  rentalPrice?: string;
  minMileage?: number;
  maxMileage?: number;
  page?: number;
  limit?: number;
}

export async function getCars(params: GetCarsParams): Promise<CarsResponse> {
  const { data } = await api.get<CarsResponse>("/cars", {
    params,
  });

  return data;
}

export async function getCarById(id: string): Promise<Car> {
  const { data } = await api.get<Car>(`/cars/${id}`);
  return data;
}

export async function getBrands(): Promise<string[]> {
  const { data } = await api.get<string[]>("/brands");
  return data;
}

export { api };
