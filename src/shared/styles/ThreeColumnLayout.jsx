import { useMemo, useRef } from "react";
import styles from "./ThreeColumnLayout.module.css";
import { useSyncAsideScroll } from "../hooks/useSyncAsideScroll.js";

export default function ThreeColumnLayout({
  scrollContainerRef,
  className = "",
  main,
  aside,
  mainClassName = "",
  asideClassName = "",
  mainProps = {},
  asideProps = {},
}) {
  // Referencias internas que permiten al hook sincronizar el desplazamiento del
  // contenido lateral sin mover el marco del <aside> completo.
  const mainRef = useRef(null);
  const asideOuterRef = useRef(null);
  const asideInnerRef = useRef(null);

  // Vinculamos el contenedor scrolleable real del layout con el contenido del
  // aside para que permanezca alineado cuando el cuerpo principal siga
  // desplazándose una vez que el panel secundario haya alcanzado su límite.
  useSyncAsideScroll(scrollContainerRef, mainRef, asideOuterRef, asideInnerRef);

  const { className: mainExtraClassName, ...restMainProps } = mainProps ?? {};
  const { className: asideExtraClassName, ...restAsideProps } =
    asideProps ?? {};

  const wrapperClassName = useMemo(
    () =>
      [styles.threeColumnLayout, className]
        .filter(Boolean)
        .join(" "),
    [className]
  );

  const computedMainClassName = useMemo(
    () =>
      [styles.threeColumnMain, mainClassName, mainExtraClassName]
        .filter(Boolean)
        .join(" "),
    [mainClassName, mainExtraClassName]
  );

  const computedAsideClassName = useMemo(
    () =>
      [styles.threeColumnAside, asideClassName, asideExtraClassName]
        .filter(Boolean)
        .join(" "),
    [asideClassName, asideExtraClassName]
  );

  return (
    <div className={wrapperClassName}>
      <main
        ref={mainRef}
        className={computedMainClassName}
        {...restMainProps}
      >
        {main}
      </main>

      <aside
        ref={asideOuterRef}
        className={computedAsideClassName}
        {...restAsideProps}
      >
        <div ref={asideInnerRef} className={styles.asideContent}>
          {aside}
        </div>
      </aside>
    </div>
  );
}
