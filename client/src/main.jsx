// Import React StrictMode
import { StrictMode } from "react";

// Import React DOM root function
import { createRoot } from "react-dom/client";

// Import BrowserRouter for navigation
import { BrowserRouter } from "react-router-dom";

// Import global Tailwind CSS
import "./index.css";

// Import the main application
import App from "./App.jsx";

// Render the application inside the root element
createRoot(document.getElementById("root")).render(

    <StrictMode>

        {/* Enable client-side routing */}
        <BrowserRouter>

            <App />

        </BrowserRouter>

    </StrictMode>
);