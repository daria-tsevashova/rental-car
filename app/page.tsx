import Link from "next/link";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.heroContent}`}>
        <h1>Find your perfect rental car</h1>
        <p>Reliable and budget-friendly rentals for any journey</p>

        <div className={styles.actions}>
          <Link href="/catalog" className={styles.primaryBtn}>
            View Catalog
          </Link>
        </div>
      </div>
    </section>
  );
}
