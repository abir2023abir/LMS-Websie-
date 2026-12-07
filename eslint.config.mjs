import nextVitals from 'eslint-config-next/core-web-vitals';

// The React Compiler rules arrived with Next.js 16 and flag long-standing patterns; keep them as warnings.
const compilerRules = ['set-state-in-effect', 'static-components', 'immutability', 'purity', 'use-memo', 'refs'];

const config = [
  ...nextVitals,
  { rules: Object.fromEntries(compilerRules.map((rule) => [`react-hooks/${rule}`, 'warn'])) },
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts'] },
];

export default config;
