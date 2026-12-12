import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
    ...nextVitals,
    ...nextTs,
    {
        // React Compiler rules flag existing mount and effect patterns in the gallery and lightbox.
        // Kept visible as warnings until those components are refactored.
        rules: {
            "react-hooks/set-state-in-effect": "warn",
            "react-hooks/purity": "warn",
            "react-hooks/immutability": "warn",
            "react-hooks/preserve-manual-memoization": "warn",
        },
    },
    globalIgnores([".next/**", "next-env.d.ts", "public/**"]),
]);
