import { ListDetailProvider } from "./contexts/ListDetailContext";
import ListDetail from "./ListDetail.page";
import styles from "./ListDetailSurface.module.css";

export default function ListDetailSurface({ list, contextValue }) {
  return (
    <div className={styles.detailMain}>
      <div className={styles.detailColumn}>
        <div className={styles.detailScrollArea}>
          <ListDetailProvider value={contextValue}>
            <ListDetail list={list} />
          </ListDetailProvider>
        </div>
      </div>
    </div>
  );
}
