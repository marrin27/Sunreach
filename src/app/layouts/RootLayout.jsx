/**
 * @file Layout de aplicación para RootLayout.
 */
import { Outlet } from "react-router-dom";
import ComposerHost from "../features/composer/ComposerHost";

export default function RootLayout() {
  return (
    <>
      <Outlet />
      <ComposerHost />
    </>
  );
}
