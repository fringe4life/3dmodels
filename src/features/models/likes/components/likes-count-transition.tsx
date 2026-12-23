import { ViewTransition } from "react";

import type { Children, Prettify } from "@/types";

import type { Likes } from "../types";

import {
  likesUpdateDecrease,
  likesUpdateIncrease,
} from "./likes-count-transition.css";

type LikesCountTransitionProps = Prettify<Children & Likes>;

const LikesCountTransition = ({
  likes,
  children,
}: LikesCountTransitionProps) => (
  <ViewTransition
    key={`likes-${likes}`}
    update={{
      decrease: likesUpdateDecrease,
      default: "auto",
      increase: likesUpdateIncrease,
    }}
  >
    {children}
  </ViewTransition>
);

export { LikesCountTransition };
