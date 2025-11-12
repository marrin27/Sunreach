import { useRef } from "react";
import styles from "./ThreeColumnLayout.module.css";
import { useSyncAsideScroll } from "../hooks/useSyncAsideScroll.js";

export default function ThreeColumnLayout({ main, aside }) {
  // No uses un scrollRef local: el scroll real está en AppLayout.contentRegion
  // El hook ahora autodetecta el contenedor scrolleable.
  const mainRef = useRef(null);
  const asideOuterRef = useRef(null);
  const asideInnerRef = useRef(null);

  useSyncAsideScroll(null, mainRef, asideOuterRef, asideInnerRef);

  return (
    <div className={styles.threeColumnLayout}>
      <main ref={mainRef} className={styles.threeColumnMain}>
        {main}
      </main>

      <aside ref={asideOuterRef} className={styles.threeColumnAside}>
        <div ref={asideInnerRef} className={styles.asideContent}>
          {aside}
        </div>
      </aside>
    </div>
  );
}
