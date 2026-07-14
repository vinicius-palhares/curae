// Shim do runtime JSX de desenvolvimento (jsxDEV).
//
// O @astryxdesign/core é publicado compilado com o runtime JSX de DEV, ou seja,
// seus componentes chamam `jsxDEV` (de "react/jsx-dev-runtime"). Num build de
// produção esse símbolo não é fornecido (o rolldown-vite resolve o jsx-dev-runtime
// sem `jsxDEV`), então o React não monta. Aqui delegamos `jsxDEV` para o `jsx` de
// produção — os argumentos extras de dev (isStaticChildren, source, self) são
// simplesmente ignorados, sem efeito no resultado.
import { jsx, jsxs, Fragment } from 'react/jsx-runtime'

export { Fragment, jsxs }
export const jsxDEV = jsx
