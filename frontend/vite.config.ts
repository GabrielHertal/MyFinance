import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const nomesExpostos = [
    "URL_API",
    "APP_NAME",
  ];
  const define = Object.fromEntries(
    nomesExpostos
      .filter((nome) => env[nome] !== undefined)
      .map((nome) => [
        `import.meta.env.${nome}`,
        JSON.stringify(env[nome]),
      ]),
  );
  return {
    define,
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
  };
});