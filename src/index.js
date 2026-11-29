import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { chargerDonneesTest } from "./services/stockageTest";

const root = ReactDOM.createRoot(document.getElementById("root"));
const demarrer = () => root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);

if (process.env.REACT_APP_MODE === "test") chargerDonneesTest().finally(demarrer);
else demarrer();
