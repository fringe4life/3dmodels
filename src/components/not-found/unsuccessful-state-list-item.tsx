import type { GenericListItemKey } from "@/components/generic-component";
import type { Prettify } from "@/types";

import * as styles from "./unsuccessful-state.css";

export type UnsuccessfulStateListItemProps = Prettify<
  GenericListItemKey & {
    text: string;
  }
>;

const UnsuccessfulStateListItem = ({
  text,
}: UnsuccessfulStateListItemProps) => (
  <li className={styles.item}>
    <span className={styles.bullet}>•</span>
    <span>{text}</span>
  </li>
);

export { UnsuccessfulStateListItem };
