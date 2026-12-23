import { type GenericSchema, type InferOutput, safeParse } from "valibot";

/**
 * The one place a guard turns Valibot's result into a value, so every brand
 * fails the same way: `undefined` for untrusted input, a thrown error for data
 * we own.
 *
 * shortcut: `undefined` doubles as the failure signal, so a schema whose valid
 * output is `undefined` reads as a failure; return the `safeParse` result if
 * such a schema ever needs a guard.
 */
export function parseValue<S extends GenericSchema>(
  schema: S,
  value: unknown
): InferOutput<S> | undefined {
  const result = safeParse(schema, value);

  return result.success ? result.output : undefined;
}

export function parseValueOrThrow<S extends GenericSchema>(
  schema: S,
  value: unknown,
  message: string
): InferOutput<S> {
  const output = parseValue(schema, value);

  if (output === undefined) {
    throw new Error(message);
  }

  return output;
}
