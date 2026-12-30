# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default {
  // other rules...
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
  },
}
```

- Replace `plugin:@typescript-eslint/recommended` to `plugin:@typescript-eslint/recommended-type-checked` or `plugin:@typescript-eslint/strict-type-checked`
- Optionally add `plugin:@typescript-eslint/stylistic-type-checked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and add `plugin:react/recommended` & `plugin:react/jsx-runtime` to the `extends` list

## How to add a feature

A feature is one tab: a list from the server, one selected row and an evaluation form. The reference is `src/features/seaLifePhotos`.

1. Add the row type: `src/shared/entities/<thing>.ts`.
2. Add the server calls: `src/api/supabase/<thing>SupabaseCalls.ts`. The list read returns `Promise<T[] | null>`.
3. Add the store: `src/features/<feature>/store.ts` with `export const use<Feature>Store = createListStore<T>({ fetchItems })`. Write a store by hand only if the feature needs more than a list and a selection. A store written by hand must call `registerReset`.
4. Add the list: `src/features/<feature>/<feature>List/index.tsx` calls `load()` on mount and reads `items`. `view.tsx` calls `select(record)` on a click.
5. Add the evaluation: `src/features/<feature>/<feature>Evaluation/index.tsx` reads `selected`. After a write it calls `await load()` and `select(null)`.
6. Add one line to the `tabs` array in `src/app/layout/view.tsx`.
7. Run the three gates (`npm run typecheck`, `npm run lint`, `npm run build`) and open the tab in the browser.

Rules for a store:

- Read one value for each hook call: `const items = use<Feature>Store((s) => s.items)`. Do not return a new object or a new array from a selector: it can cause an endless render loop.
- `reload()` is the second read action of `createListStore`. It sets the list to the result with no check, and it does not catch a read error. The Sea Life evaluation uses it to keep the behaviour that it had before the store. A new feature uses `load()`.

A new feature changes 1 line in `src/app` (the tab) and adds 0 files to `src/state`.
