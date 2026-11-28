import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import { Home } from "./pages/Home";
import { Deck } from "./slides/Deck";
import "./index.css";

const router = createBrowserRouter([
  { path: "/", Component: Home },
  {
    path: "/slides",
    children: [
      { index: true, element: <Navigate to="/slides/1" replace /> },
      { path: ":slide", Component: Deck },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
