import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import { Deck } from "./slides/Deck";
import "./index.css";

const router = createBrowserRouter([
  { path: "/", lazy: async () => ({ Component: (await import("./App")).App }) },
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
