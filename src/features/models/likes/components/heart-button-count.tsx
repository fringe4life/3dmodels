import type { Likes } from "../types";
import { LikesCountTransition } from "./likes-count-transition";

import { heartCountClassName } from "./heart-button.css";

const HeartButtonCount = ({ likes }: Likes) => (
  <LikesCountTransition likes={likes}>
    <span className={heartCountClassName}>{likes}</span>
  </LikesCountTransition>
);

export { HeartButtonCount };
