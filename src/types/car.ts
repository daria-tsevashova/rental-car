export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  img: string;
  rentalPrice: string;
  rentalCompany: string;
  address: string;
  mileage: number;
  fuelConsumption: string;
  engineSize: string;
  description: string;
  accessories: string[];
  functionalities: string[];
  rentalConditions: string[];
}

export interface RentalFormData {
  name: string;
  email: string;
  phone: string;
  bookingDate: string;
  comment: string;
}

export interface FilterParams {
  brand: string;
  rentalPrice: string;
  minMileage: string;
  maxMileage: string;
}

export interface CarsResponse {
  cars: Car[];
  totalCars: number;
  page: number;
  totalPages: number;
}
