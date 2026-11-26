import Image from "next/image";
import { Icon } from "./Icons";
import { CATEGORIES } from "@/lib/site-data";

type Category = {
  id?: number;
  slug: string;
  label: string;
  image_path?: string;
  image?: string;
  icon: string;
};

export default function Categories({ categories }: { categories?: Category[] }) {
  const data = categories || CATEGORIES;

  return (
    <section className="categorias" aria-label="Categorias de produtos">
      <div className="container">
        <ul className="cat-grid">
          {data.map((category) => {
            const imagePath = ("image_path" in category && category.image_path) || ("image" in category && category.image) || "/img/cat-placeholder.jpg";
            return (
              <li key={category.slug}>
                <a className="cat" href="#produtos">
                  <Image src={imagePath as string} alt="" width={300} height={248} />
                  <span className="cat__icon">
                    <Icon name={category.icon} />
                  </span>
                  <span className="cat__label">{category.label}</span>
                  <span className="cat__go">
                    <Icon name="circle-arrow" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
