# Variance annotations

`out` and `in` on a type parameter are a claim about where that parameter is used inside the type: `out T` says `T` only leaves (property values, return types), `in T` says it only arrives (function parameters), `in out T` says both. The compiler checks the claim where the type is declared, then compares instantiations by the declared variance instead of measuring the body again.

Read this before adding or removing `out`, `in` or `const` on a type parameter, and before trusting one of these annotations to mean more than it does. Every row below was measured against the TypeScript this repo pins (`7.0.2`); the error codes are the ones you will see.

The reference implementation in the dependency graph is Valibot 1.6 — `node_modules/valibot/dist/index.d.mts`:

```ts
interface BaseSchema<out TInput, out TOutput, out TIssue extends BaseIssue<unknown>> { … }
interface BaseTransformation<in out TInput, out TOutput, out TIssue extends BaseIssue<unknown>> { … }
```

`TInput` is `out` on a schema because `~run` takes an `UnknownDataset` and `TInput` only appears in `~standard` and `~types`, which are properties. It is `in out` on a transformation because `~run` consumes a `SuccessDataset<TInput>` while `~types` still exposes it. Valibot states the motive itself:

> The explicit variance annotations of the generics spare TypeScript from measuring the variance of this interface (see [issue #1663](https://github.com/fabian-hiller/valibot/issues/1663)).

## What it does and does not change

- **Checked once, at the declaration.** An annotation the body contradicts is an error listing the instantiation that failed (`TS2636`).
- **Preserved in `.d.ts`, absent from `.js`.** A consumer of the declaration inherits the claim; the runtime is untouched.
- **No effect on inference.** A generic function infers the same `T` from an annotated container as from a plain one.
- **One effect on assignability.** Method bivariance is lost on an annotated type. Nothing else moves.
- **Not a speed-up at this repo's scale.** Measuring variance walks a type's body; declaring it skips the walk. That earns an issue in Valibot's deeply nested schema graph and is invisible three fields deep, which is why the annotations here are documentation the compiler checks rather than a performance change.

## How a position is measured

| Position in the declaration                        | Measured as   | Consequence                                                       |
| -------------------------------------------------- | ------------- | ----------------------------------------------------------------- |
| property, `readonly` or not                        | covariant     | `out` accepted on a mutable `value: T`                            |
| accessor — getter or setter                        | covariant     | `in` rejected on either; both are `out`                           |
| method parameter — `accept(value: T): void`        | bivariant     | `out` accepted on a type that consumes `T` through a method       |
| function property parameter — `(value: T) => void` | contravariant | `out` rejected (`TS2636`)                                         |
| constructor parameter                              | ignored       | `class Box<out T> { constructor(readonly value: T) {} }` compiles |
| static member                                      | out of scope  | `static value: T` is `TS2302`                                     |

The first two rows are the surprise: **`out` does not mean `readonly`.** TypeScript measures properties covariantly whether or not they are writable, so `interface Mutable<out T> { value: T }` compiles. An `out` annotation rejects a T-consuming _function property_; it does not stop a field being overwritten, and it does not stop a method from consuming `T`, because method parameters are bivariant.

That makes the annotation a narrow guard. On a type that already only produces `T`, the one future edit it catches is somebody adding a function-typed member that consumes `T`. It catches nothing else.

## Where the annotation is legal

| Declaration                                                                                             | `in` / `out` | Error otherwise |
| ------------------------------------------------------------------------------------------------------- | ------------ | --------------- |
| `interface` type parameter                                                                              | allowed      | —               |
| `class` type parameter                                                                                  | allowed      | —               |
| type alias whose body resolves to an object, function, constructor or mapped type                       | allowed      | —               |
| type alias whose body resolves to a union, an intersection, a conditional or a bare interface reference | not allowed  | `TS2637`        |
| function, method or arrow generic                                                                       | not allowed  | `TS1274`        |

The mapped-type row is why `PaginatedResultSuccess<T>` and `ToPaginationParams<T>` can carry an annotation through `Prettify<…>`, while `RawPaginatedResult<T> = ListObject<T>` cannot: `Prettify` resolves to a mapped type, a bare reference to an interface does not. Union bodies are the common blocker — `PaginatedResult<T>` and `Result<T, E>` are unions, so the annotation is simply unavailable there. Do not reshape a union to get the syntax back.

## Callers: what the annotation adds and what it removes

```ts
interface Method<T> {
  accept(value: T): void;
}

declare const wide: Method<string | number>;
const narrow: Method<string> = wide; // compiles: method parameters are bivariant

interface MethodOut<out T> {
  accept(value: T): void;
}

declare const wideOut: MethodOut<string | number>;
const narrowOut: MethodOut<string> = wideOut; // TS2322 — declared variance replaces the measurement
```

Annotating is a one-way door for callers: a narrowing assignment that compiled plainly fails annotated. Check a type's call sites before adding one. None of the types annotated in this repo is narrowed today.

`TS2636` names instantiations as `X<sub-T>` and `X<super-T>`. Those are placeholders, not types you wrote — the message is saying the annotation implies `X<super-T>` is assignable to `X<sub-T>` when the body says the opposite.

## `const` is a different axis

`const` constrains _inference_; `in` / `out` constrain _variance_. They are orthogonal, and the only declaration that accepts both is a class type parameter.

| Declaration             | `<const T>` | Error otherwise |
| ----------------------- | ----------- | --------------- |
| function, method, arrow | allowed     | —               |
| class                   | allowed     | —               |
| interface, type alias   | not allowed | `TS1277`        |

```ts
class Box<const out T> {
  readonly value!: T;
}
```

Modifiers read `const`, then `in`, then `out`. `<out in T>` is `TS1029`. On an interface, `<const out T>` fails at `const` with `TS1277` — `out` alone is fine there.

What `const` changes, measured:

| Call                                    | `<T>`           | `<const T>`         |
| --------------------------------------- | --------------- | ------------------- |
| `f({ x: 1 })`                           | `{ x: number }` | `{ readonly x: 1 }` |
| `f([1, 2])`                             | `number[]`      | `readonly [1, 2]`   |
| `f<T extends readonly string[]>(["a"])` | `string[]`      | `readonly ["a"]`    |
| `new Box("a").value`                    | `string`        | `"a"`               |

A constraint is not a substitute: `<T extends readonly string[]>` still infers `string[]`.

## `NoInfer<T>` is the inference-side tool

`NoInfer<T>` removes a position as an inference candidate; variance says nothing about which positions inference uses. They solve different problems and are not interchangeable:

```ts
declare function pick<T>(primary: T, secondary: NoInfer<T>): T;

pick("a", "b"); // T is "a", so "b" fails as TS2345 rather than widening T
```

## In this repo

| Type                                                                                                              | Annotation | Why                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------- |
| `Success<out T>`, `Failure<out E>` — `src/utils/try-catch.ts`                                                     | `out`      | `data` and `error` are the only uses                                                                 |
| `ListObject<out T>`, `PaginatedResultSuccess<out T>`, `ToPaginationParams<out T>` — `src/lib/pagination/types.ts` | `out`      | `items` is the only use; bodies are an interface and two `Prettify<…>` mapped types                  |
| `ToPaginationResult<out T>` — `src/lib/pagination/utils/to-pagination.ts`                                         | `out`      | same                                                                                                 |
| `FormDataObjectSchema<out TOutput>` — `src/lib/safe-action.ts`                                                    | `out`      | mirrors Valibot's `StandardProps<out TInput, out TOutput>`, the type this shim stands in for         |
| `PaginatedResult<T>`, `Result<T, E>`                                                                              | none       | union bodies — `TS2637`                                                                              |
| `RawPaginatedResult<T>`, `Maybe<T>`, `List<T>`                                                                    | none       | bodies resolve to a bare reference or a union — `TS2637`                                             |
| `GenericComponentProps<T, P, E>`                                                                                  | none       | `T` arrives through `renderProps` and leaves through `items`; `in out` is honest and asserts nothing |

`in` has no site in `src/`: every generic container here produces its payload, and the only T-consuming shapes are method parameters (bivariant) and `FormDataObjectSchema.validate`, whose argument is `unknown`.

## Convention

1. Annotate a shared generic container whose direction is fixed and whose body resolves to an object or mapped type. Add `readonly consume: (value: T) => void` to `ListObject` and `bun run type` fails.
2. Do not annotate a type whose `T` flows both ways. `in out` compiles and asserts nothing.
3. Do not use the annotation to express `readonly` or to police a method-shaped sink; neither is checked.
4. When the body is a union or a bare reference, leave the type alone.
5. Adding one is a one-way door for callers. Check call sites first.

## Related

- Valibot's variance pass: [issue #1663](https://github.com/fabian-hiller/valibot/issues/1663), and the annotated interfaces in `node_modules/valibot/dist/index.d.mts`.
- TypeScript release notes: [4.7 variance annotations](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html), [5.0 `const` type parameters](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html), [5.4 `NoInfer`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html).
- Branded ids are the other place a type parameter carries a claim the compiler checks: [ADR 0006](./adr/0006-a-brand-arrives-by-parse-or-a-named-mint.md).
