import Image from "next/image";
import styles from "./Advertisements.module.css";

type Advertisement = {
  id: number;
  title: string;
  imagePath: string;
  url?: string;
};

export default function Advertisements({ ads }: { ads: Advertisement[] }) {
  if (!ads || ads.length === 0) return null;

  return (
    <section className={styles.ads_section} aria-label="Publicidades">
      <div className="container">
        <div className={styles.ads_carousel}>
          {ads.map((ad) => (
            <div key={ad.id} className={styles.ad_item}>
              {ad.url ? (
                <a href={ad.url} target="_blank" rel="noopener noreferrer">
                  <Image
                    src={ad.imagePath}
                    alt={ad.title}
                    width={1200}
                    height={300}
                    priority
                  />
                </a>
              ) : (
                <Image
                  src={ad.imagePath}
                  alt={ad.title}
                  width={1200}
                  height={300}
                  priority
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
