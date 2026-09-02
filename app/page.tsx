import Link from "next/link";
import DepthParallaxHero from "@/components/DepthParallaxHero/DepthParallaxHero";
import styles from "./page.module.css";

const heroParallaxSettings = {
  strength: 18,
  sensitivity: 20,
  smoothing: 0.08,
  mobileStrengthMultiplier: 0.38,
};

export default function HomePage() {
  return (
    <section className={styles.hero}>
      <DepthParallaxHero
        imageSrc="/images/home/Picture.jpg"
        imageRetinaSrc="/images/home/Picture@2x.jpg"
        depthMapSrc="/images/depthmap/depth-map.jpg"
        depthMapRetinaSrc="/images/depthmap/depth-map@2x.jpg"
        imageAlt="Premium rental car hero background"
        settings={heroParallaxSettings}
        priority
      >
        <div className={`container ${styles.heroContent}`}>
          <h1>Find your perfect rental car</h1>
          <p>Reliable and budget-friendly rentals for any journey</p>

          <div className={styles.actions}>
            <Link href="/catalog" className={styles.primaryBtn}>
              View Catalog
            </Link>
          </div>
        </div>
      </DepthParallaxHero>
    </section>
  );
}
