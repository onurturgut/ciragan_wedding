"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  defaultHome,
  defaultSettings,
  features,
  gallery,
  organizations,
  posts,
  requests,
} from "./mock";
function useDemoState() {
  const [home, setHome] = useState(defaultHome);
  const [settings, setSettings] = useState(defaultSettings);
  const [galleryItems, setGalleryItems] = useState(gallery);
  const [orgItems, setOrgItems] = useState(organizations);
  const [blogItems, setBlogItems] = useState(posts);
  const [requestItems, setRequestItems] = useState(requests);
  const [featureItems, setFeatureItems] = useState(features);
  useEffect(() => {
    void fetch("/api/site-settings", { cache: "no-store" })
      .then(async (response) => {
        if (response.ok) setSettings(await response.json());
      })
      .catch(() => undefined);
  }, []);
  return {
    home,
    setHome,
    settings,
    setSettings,
    galleryItems,
    setGalleryItems,
    orgItems,
    setOrgItems,
    blogItems,
    setBlogItems,
    requestItems,
    setRequestItems,
    featureItems,
    setFeatureItems,
  };
}
const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const value = useDemoState();
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("DemoProvider is required");
  return value;
}
