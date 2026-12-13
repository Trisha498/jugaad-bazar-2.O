
import { Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import Marketplace from "./pages/Marketplace.jsx";
import Sell from "./pages/Sell.jsx";
import Exchange from "./pages/Exchange.jsx";
import Login from "./pages/Login.jsx";

function NotFound() {
  return (
    <main className="container section-padding">
      <h1>404 - Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist.</p>
    </main>
  );
}

export default function RouterView() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/marketplace" element={<Marketplace />} />
      <Route path="/sell" element={<Sell />} />
      <Route path="/exchange" element={<Exchange />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
