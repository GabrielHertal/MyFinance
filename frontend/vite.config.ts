import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const define = Object.fromEntries(
    Object.entries(env).map(([nome, valor]) => [
      `import.meta.env.${nome}`,
      JSON.stringify(valor),
    ]),
  )
  const plugins = [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ];
  return { define, plugins };
});