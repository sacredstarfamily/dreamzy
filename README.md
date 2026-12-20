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


## Dreamzy journal

The React client uses the original Dreamzy cloud logo and the Flask API configured by
`VITE_API_URL` (default: `https://dreamzyapi.onrender.com`).
The journal is private by default, with a separate public Discover feed. Sleep-window
statistics use the recorded start and end clock times, not measured sleep.

### Checks

```sh
npm ci
npm run lint
node --test tests/sleep.test.mjs
npm run build
```

An optional browser smoke test uses a mocked API, so it does not create accounts
or dreams in production:

```sh
python -m pip install playwright
python -m playwright install chromium
npm run preview -- --host 127.0.0.1 --port 4173
# In another terminal:
python tests/browser_smoke.py
```

Set `DREAMZY_TEST_URL` to test a different preview server. The smoke test assumes
the default API URL. Set `DREAMZY_SCREENSHOTS` to a local directory to save
desktop, journal and mobile screenshots.
