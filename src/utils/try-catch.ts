type SuccessResult<T> = readonly [T, null];

type ErrorResult<E = unknown> = readonly [null, E];

/**
 * Resultado de `tryCatch` / `tryCatchSync`.
 * Comprueba siempre con `error !== null` (nunca `if (error)`): se puede lanzar
 * cualquier valor, incluidos `undefined`, `0` o `''`, y todos ellos son falsy.
 */
export type Result<T, E = unknown> = SuccessResult<T> | ErrorResult<E>;

/**
 * Ejecuta una promesa (o una función que la devuelve) y devuelve `[data, null]` o `[null, error]`.
 * Pasar una función también captura los errores lanzados de forma síncrona.
 * Nunca lanza.
 */
export const tryCatch = async <T, E = unknown>(
  promiseOrFn: Promise<T> | (() => Promise<T>),
): Promise<Result<T, E>> => {
  try {
    const data = await (typeof promiseOrFn === 'function' ? promiseOrFn() : promiseOrFn);
    return [data, null] as const;
  } catch (error) {
    return [null, error as E] as const;
  }
};

/**
 * Versión síncrona de `tryCatch` para funciones que no devuelven promesa
 * (SQLite, SecureStore síncrono, validaciones...). Nunca lanza.
 */
export const tryCatchSync = <T, E = unknown>(fn: () => T): Result<T, E> => {
  try {
    const data = fn();
    return [data, null] as const;
  } catch (error) {
    return [null, error as E] as const;
  }
};
