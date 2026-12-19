import { FaArrowUp } from "react-icons/fa";
import { visuallyHidden } from "@/styles/layout.css";
import { topLink } from "./top-link.css";

const TopLink = () => (
  <a className={topLink} href="#top">
    <FaArrowUp />
    <span className={visuallyHidden}>Back to top</span>
  </a>
);

export { TopLink };
