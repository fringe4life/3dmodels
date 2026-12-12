/** RFC 9562 UUID v7: version nibble `7`, RFC 4122 variant `8|9|a|b`. */
export const UUID_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** A fixed-width format: 36 characters, hyphens included. */
export const UUID_V7_LENGTH = 36;
