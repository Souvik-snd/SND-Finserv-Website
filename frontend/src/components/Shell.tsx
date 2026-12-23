"use client";
import dynamic from "next/dynamic";

// The placeholder has the real header's classes, so its height is reserved while the app loads.
export default dynamic(() => import("./Site"), {
  ssr: false,
  loading: () => (
    <header className="site-header">
      <div className="header-inner" />
    </header>
  ),
});
