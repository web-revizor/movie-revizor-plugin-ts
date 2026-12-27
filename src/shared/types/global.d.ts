export {};

/** Host channels; each takes `JSON.stringify(args)` and answers as listed in docs/plugin-api.md. */
type SendMessageMethod =
  | 'pluginRequest'
  | 'showDialogData'
  | 'showDialogFields'
  | 'getSavedData'
  | 'getItemData'
  | 'setItemData'
  | 'showToast'
  | 'setPluginInit'
  | 'isPluginInit';

declare global {
  // The engine is not a browser: only these exist besides the ECMAScript
  // built-ins. No fetch, URL, atob, TextDecoder (app 1.10.1 and older).
  function setTimeout<A extends unknown[]>(fn: (...args: A) => void, ms?: number, ...args: A): number;
  function clearTimeout(id: number): void;
  const console: Record<'log' | 'warn' | 'error', (...args: unknown[]) => void>;

  // The answer's shape depends on the channel (docs/plugin-api.md); kept as
  // this union for plugins written against earlier versions of the SDK.
  function sendMessage(
    method: SendMessageMethod,
    payload: string
  ): Promise<number | string | boolean | Record<string, never> | null | undefined>;
}
