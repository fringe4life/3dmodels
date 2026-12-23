import type { ReactNode } from "react";

import { GenericComponent } from "@/components/generic-component";
import type { UnsuccessfulStateListItemProps } from "@/components/not-found/unsuccessful-state-list-item";
import { UnsuccessfulStateListItem } from "@/components/not-found/unsuccessful-state-list-item";

import * as styles from "./unsuccessful-state.css";

interface UnsuccessfulStateProps {
  action?: ReactNode;
  heading: string;
  isError?: boolean;
  listItems: UnsuccessfulStateListItemProps[];
  subheading: string;
}

const renderUnsuccesfulItem = ({ text }: UnsuccessfulStateListItemProps) => ({
  text,
});

const UnsuccessfulState = ({
  heading,
  subheading,
  action,
  listItems,
  isError = false,
}: UnsuccessfulStateProps) => (
  <div
    className={styles.container}
    data-error={isError}
    data-not-found={!isError}
  >
    <div className={styles.content}>
      <div className={styles.intro}>
        <h1 className={styles.heading}>{heading}</h1>
        <p className={styles.subheading}>{subheading}</p>
      </div>

      <div className={styles.suggestions}>
        <h2 className={styles.title}>What you can do:</h2>
        <GenericComponent
          as="ul"
          Component={UnsuccessfulStateListItem}
          className={styles.list}
          items={listItems}
          renderProps={renderUnsuccesfulItem}
        />
      </div>
      {action === undefined ? null : (
        <div className={styles.actions}>{action}</div>
      )}
    </div>
  </div>
);

export { UnsuccessfulState };
