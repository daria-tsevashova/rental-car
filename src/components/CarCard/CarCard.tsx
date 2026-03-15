import Link from "next/link";
import Image from "next/image";
import { Car } from "@/types/car";
import { formatMileage, getLocation } from "@/utils/formatters";
import styles from "./CarCard.module.css";

interface CarCardProps {
  car: Car;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export default function CarCard({
  car,
  favorite,
  onToggleFavorite,
}: CarCardProps) {
  const location = getLocation(car.address).replace(", ", " | ");
  const price = car.rentalPrice.startsWith("$")
    ? car.rentalPrice
    : `$${car.rentalPrice}`;

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <Image
          src={car.img}
          alt={`${car.brand} ${car.model}`}
          fill
          unoptimized
          className={styles.image}
        />
        <button
          type="button"
          className={`${styles.favoriteBtn} ${favorite ? styles.favoriteActive : ""}`}
          onClick={() => onToggleFavorite(car.id)}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        >
          {favorite ? "♥" : "♡"}
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.textBlock}>
          <div className={styles.topLine}>
            <h3>
              <span className={styles.titleText}>
                {car.brand} <span className={styles.model}>{car.model}</span>
              </span>
              <span className={styles.year}>, {car.year}</span>
            </h3>
            <p className={styles.price}>{price}</p>
          </div>

          <div className={styles.metaBlock}>
            <p className={styles.meta}>
              {location} | {car.rentalCompany}
            </p>
            <p className={styles.meta}>
              {car.type} | {formatMileage(car.mileage)} km
            </p>
          </div>
        </div>

        <Link href={`/catalog/${car.id}`} className={styles.moreBtn}>
          Read more
        </Link>
      </div>
    </article>
  );
}
