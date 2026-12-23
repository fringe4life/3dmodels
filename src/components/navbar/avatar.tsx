import Image from "next/image";
import { FaUserCircle } from "react-icons/fa";

import type { User } from "@/lib/auth/auth-types";
import type { Maybe } from "@/types";

import * as styles from "./auth.css";

interface AvatarProps {
  user: Maybe<Pick<Partial<User>, "name" | "image">>;
}

const Avatar = ({ user }: AvatarProps) => {
  if (!user) {
    return null;
  }
  if (user.image) {
    return (
      <Image
        alt={user.name ?? "User avatar"}
        className={styles.image}
        height={32}
        sizes="32px"
        src={user.image}
        width={32}
      />
    );
  }
  return <FaUserCircle aria-hidden="true" className={styles.fallback} />;
};

export { Avatar };
