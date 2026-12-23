import { FaArrowUp } from "react-icons/fa";

import { topLink } from "./top-link.css";
import { visuallyHidden } from "@/styles/layout.css";

const TopLink = () => (
  <a className={topLink} href="#top">
    <FaArrowUp />
    <span className={visuallyHidden}>Back to top</span>
  </a>
);

export { TopLink };
