# RentalCar Frontend

Frontend part of the RentalCar web application for browsing and booking rental cars.

## Tech Stack

- Next.js (App Router)
- TypeScript
- Axios
- Zustand
- CSS Modules

## Main Features

- Home page with primary CTA button `View Catalog`
- Catalog page with backend filtering by:
  - brand
  - price
  - mileage range (`from` / `to`)
- Backend pagination with `Load More`
- Car details page (`/catalog/:id`) with rental form
- Favorites list with persistence after page refresh
- Success notification after booking form submit

## API

The app uses RentalCar backend API:

- https://car-rental-api.goit.global/api-docs/

Main endpoints used:

- `GET /brands`
- `GET /cars`
- `GET /cars/:id`

## Routes

- `/` - Home page
- `/catalog` - Catalog page
- `/catalog/:id` - Car details page

## Installation and Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
npm run start
```

## Author

- Project author: RentalCar test task implementation
