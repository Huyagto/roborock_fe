import PosCatalogPanel from "./PosCatalogPanel";
import PosCartPanel from "./PosCartPanel";
import styles from "@/features/pos/styles/PosWorkbench.module.css";

export default function PosCheckoutSection(props) {
  return (
    <section className={styles.posWorkbench}>
      <section className={styles.posLayout}>
        <PosCatalogPanel {...props} />
        <PosCartPanel {...props} />
      </section>
    </section>
  );
}
