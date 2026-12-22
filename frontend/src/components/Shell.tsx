"use client";
import dynamic from "next/dynamic";

export default dynamic(() => import("./Site"), { ssr: false });
