import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@zendeskgarden/css-bedrock/dist/index.css";
import "./index.css";
import CustomerApp from "./CustomerApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CustomerApp />
  </StrictMode>,
);
