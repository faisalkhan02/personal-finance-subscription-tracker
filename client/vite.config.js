// Import Vite configuration
import { defineConfig } from "vite";

// Import React plugin
import react from "@vitejs/plugin-react";

// Import Tailwind CSS plugin
import tailwindcss from "@tailwindcss/vite";

// Configure React and Tailwind CSS
export default defineConfig({

    plugins: [
        react(),
        tailwindcss()
    ],

    // Configure development server
    server: {
        port: 5173,
        strictPort: true
    }
});