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
6. Add the tab in `src/app/layout/view.tsx`: one `lazyView` line for the list, one `lazyView` line for the evaluation, and one line in the `tabs` array. The browser gets the code of a tab when the user opens the tab for the first time.
7. Run the three gates (`npm run typecheck`, `npm run lint`, `npm run build`) and open the tab in the browser.

Rules for a store:

- Read one value for each hook call: `const items = use<Feature>Store((s) => s.items)`. Do not return a new object or a new array from a selector: it can cause an endless render loop.
- `reload()` is the second read action of `createListStore`. It sets the list to the result with no check, and it does not catch a read error. The Sea Life evaluation uses it to keep the behaviour that it had before the store. A new feature uses `load()`.

A new feature changes 1 line in `src/app` (the tab) and adds 0 files to `src/state`.


## How to style a feature tab

The tool has one look for all tabs: the colour tokens in `src/styles/tokens.scss`, the shared classes in `src/styles/shared.scss`, and the shell in `src/app/layout`. `src/styles/base.scss` loads the tokens and the shared classes one time. A feature does not import them.

Two tabs are the models: Sea Life (`src/features/seaLifePhotos`) and Photo Bucket (`src/features/photoAudit`).

### The two rooms

The tool has a light room (the default) and a deep room. The switch is in the header. The room is the attribute `data-ss-room` (`light` or `deep`) on the `<html>` element. The key `ssAdminRoom` of `localStorage` keeps the choice. `index.html` sets the attribute before the first paint.

A token has the same name in the two rooms. Only its value changes. A style that uses tokens only is correct in the two rooms.

### How the page of a queue works

The page shows one region at a time: the list of the queue, or the record that the user chose.

1. The list shows first.
2. A click on a row puts the record in the place of the list. The header then shows the "Back" button.
3. "Back" (or the Escape key, when the focus is not in an input) shows the list again. The list keeps its rows and its scroll position. It does not read the database again.
4. A click on a different queue in the side menu shows the list of that queue. The shell removes the selection of the queue that the user leaves.

The two regions stay mounted. The region that does not show has the class `ss-region--off` and `aria-hidden`. It is not visible, but it keeps its size, so a map in a record gets a correct size.

The shell finds a row with this rule: a row is a direct `<div>` child of the list root, and the list root has the classes `mt-4 flex-column`. The smoke checks use the same rule. Do not change these two classes, and do not put an element between the root and a row.

When a handler of the record removes the selection (for example after "Reject"), the list shows again. When the handler keeps the selection, the user stays on the record.

The tool has no router. The Back button of the browser leaves the tool.

### The entry of a queue

`src/app/layout/queueEntries.ts` is the one place where a queue tells the shell about its list and its record. The function `useQueueEntries` has one line for each queue. A line gives:

| Field | Use |
|---|---|
| `count` | The count of rows of the list. The side menu shows it beside the queue. No value = the list was not read. |
| `hasSelection` | True when the queue holds a selected record. The record shows only then. |
| `clearSelection` | Removes the selection. The shell calls it for "Back", for Escape, and when the user leaves the queue. |
| `selectedRow` | Optional. Only for a list whose row handler must not run two times for one record (the two dive site queues). |

A queue with a store of `createListStore` uses the helper `useStoreEntry`:

```ts
// Sea Life
't-1': useStoreEntry(useSeaLifePhotosStore),
```

The name of a queue is a comment line above its line, above its values and above its imports. Keep these comment lines: with them, two pull requests that each change one queue do not change lines that touch.

A queue that keeps its selection in a React context of `src/state` uses the helper `contextEntry`. It gets no count. When you move a feature to a store, replace its line with `useStoreEntry(<the store>)`, and remove the values and the imports of that queue. For the two dive site queues, keep the helper `useDiveSiteEntry` around it: `useDiveSiteEntry(useStoreEntry(<the store>), <the selected record>, <the list>)`.

A tool with no record (Photo Bucket) has the entry `null` and `tabContent: null` in the `tabs` array of `view.tsx`. It gets the full page and no "Back" button.

### The tokens

Use a token for each colour: `var(--ss-...)`.

| Token | Use |
|---|---|
| `--ss-ground` | The ground of the page. |
| `--ss-surface`, `--ss-fill`, `--ss-glow` | The colour, the gradient and the shadow of a card. |
| `--ss-seam-core`, `--ss-seam-edge` | The two thin lines at the top edge of a card in the deep room. |
| `--ss-soft` | The ground of an input and of a photo frame. |
| `--ss-fg` | Text. |
| `--ss-muted` | A label, or text of less importance. Use it on the surface only. |
| `--ss-line` | A thin line or a border. |
| `--ss-structure` | A heading, and the secondary button. |
| `--ss-act`, `--ss-on-act` | The primary button and its text. |
| `--ss-ring` | The focus ring and the ring of a selected row. |
| `--ss-pill` | The ground of a count pill and of a neutral badge. |
| `--ss-gold-wash` | The ground of a changed value. |
| `--ss-danger`, `--ss-danger-text`, `--ss-danger-wash` | The border, the text and the ground of a danger button or badge. |
| `--ss-wash`, `--ss-wash-strong`, `--ss-wash-sel` | The ground of a row below the pointer, of the active queue, of a selected row. |
| `--ss-chrome-fg`, `--ss-chrome-line`, `--ss-side`, `--ss-top`, `--ss-rail`, `--ss-foot` | The metal parts of the shell. A feature does not use them. |
| `--ss-font` | The font of the tool (Geist, then the system font). |

To add a token, add it to the two mixins `room-light` and `room-deep` in `tokens.scss`.

### The shared classes

| Class | Use |
|---|---|
| `ss-list` | The root of a list view. Add `ss-list--grid` for photo tiles. |
| `ss-row` | A list row. It is 56 px high or more. Add `ss-row--selected` for the selected row (a ring and a wash; the list of a queue does not show them, see rule 8). Add `ss-row--tile` for a photo tile. |
| `ss-row_text`, `ss-row_title`, `ss-row_meta` | The text column of a row, its first line, its second line. |
| `ss-badge` | A pill with one word. `ss-badge--gold` and `ss-badge--danger` change its colour. |
| `ss-eval` | The root of an evaluation view. Add `ss-eval--split` for two columns (they become one column in a narrow window). |
| `ss-eval_part` | One column of `ss-eval--split` that holds more than one card. |
| `ss-tool` | The root of a tool with no record. |
| `ss-surface` | The glass card. Add `ss-card` for the padding and the gaps. |
| `ss-columns` | Cards side by side. |
| `ss-title`, `ss-heading`, `ss-note` | The title of a view, the heading of a card, a note. |
| `ss-prose` | A long text. It limits the line length. |
| `ss-field`, `ss-label`, `ss-value` | A label above its value. `ss-field--plain` removes the line above. `ss-value--changed` marks a changed value. |
| `ss-media` | A frame for a photo. `ss-media--thumb`, `ss-media--tile` and `ss-media--hero` set the size. |
| `ss-actions` | The row of buttons of a record. |

The shared components take the look by themselves inside `ss-list`, `ss-eval` and `ss-tool`:

- `Button` (`src/shared/ui/button`): give `variant="primary"`, `"secondary"`, `"danger"` or `"quiet"`. With no `variant`, the button keeps its old look.
- `TextInput`, `SecureTextInput` and `Select` (`src/shared/ui`): no change in the call.

### A list view

```tsx
// The root keeps `mt-4 flex-column`. Each row is a direct <div> child.
<div className="mt-4 flex-column ss-list">
    {records.map((record) => (
        <div
            key={record.id}
            className={`ss-row ${selected?.id === record.id ? 'ss-row--selected' : ''}`}
            onClick={() => select(record)}
        >
            <div className="ss-row_text">
                <div className="ss-row_title">{record.name}</div>
                <div className="ss-row_meta">{record.region}</div>
            </div>
            <span className="ss-badge">{record.status}</span>
        </div>
    ))}
</div>
```

### An evaluation view

```tsx
<form className="ss-eval" onSubmit={handleSubmit(onSubmit)}>
    <h2 className="ss-title">{record.name}</h2>
    <div className="ss-surface ss-card">
        <div className="ss-field ss-field--plain">
            <span className="ss-label">Contributor</span>
            <span className="ss-value">{record.userName}</span>
        </div>
        <label className="ss-field">
            <span className="ss-label">Date</span>
            <TextInput {...register('date')} />
        </label>
    </div>
    <div className="ss-actions">
        <Button variant="primary" type="submit">Approve</Button>
        <Button variant="danger" type="submit">Reject</Button>
    </div>
</form>
```

### The rules

1. Give each view one root class: `ss-list`, `ss-eval` or `ss-tool`. A view with a root class gets the tokens of the room. A view with no root class stays on a light card ("paper") in the two rooms, so that its old colours stay readable. Thus you can style one tab at a time.
2. Do not write a colour value in a feature. Use a token. This rule includes `style={{ ... }}` in a view.
3. Use the shared classes first. Add a class to the Sass module of the feature only for a layout that the shared classes do not give. Use tokens in it.
4. Do not change a handler, a store, a server call, or a text that the user reads. A new look changes class names and wrapper elements only.
5. Keep the hooks of the smoke checks: the list root `div.mt-4.flex-column` with its rows as direct `<div>` children, and the order and the texts of the inputs and the buttons of a record.
6. Text has a contrast of 4.5:1 or more in the two rooms. Do not put `--ss-muted` text on a wash: in the deep room its contrast is below 4.5:1.
7. A control that the user can click is 44 px high or more.
8. A selected row uses `ss-row--selected`. Do not show a state with a colour change only. In the list of a queue the class shows no ring and no wash: the list shows only while no record is open, and most lists select their first row by themselves. A row below the pointer has the wash, and a row with the keyboard focus has the ring.
9. Do not add a new Sass file that starts with `@import`. Each one adds deprecation warnings to the build.

### How to examine the result

1. Run the three gates: `npm run typecheck`, `npm run lint`, `npm run build`.
2. Open the tab in the light room and in the deep room. Choose a row, then use "Back".
3. Make the window 420 px wide. The page must not scroll to the side.
4. Use the Tab key. Each control must show the focus ring.
