import PosCatalogPanel from "./components/PosCatalogPanel";
import PosCartPanel from "./components/PosCartPanel";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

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
