import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';  // ← This imports Tailwind for the ENTIRE app

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


// .................



// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import { ReactKeycloakProvider } from "@react-keycloak/web";
// import Keycloak from "keycloak-js";
// import keycloakConfig from "./config/keycloakConfig";  // Relative path
// import App from "./App";
// import "./index.css";

// const keycloak = new Keycloak(keycloakConfig);

// ReactDOM.createRoot(document.getElementById('root')).render(
//   <React.StrictMode>
//     <ReactKeycloakProvider authClient={keycloak}>
//       <App />
//     </ReactKeycloakProvider>
//   </React.StrictMode>
// );