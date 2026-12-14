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
    void fetch("/api/content", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : []))
      .then((items: Array<Record<string, unknown>>) => {
        const galleryContent = items.filter((item) => item.type === "gallery");
        const organizationContent = items.filter(
          (item) => item.type === "organization",
        );
        const postContent = items.filter((item) => item.type === "post");
        if (galleryContent.length)
          setGalleryItems(galleryContent as unknown as typeof gallery);
        if (organizationContent.length)
          setOrgItems(organizationContent as unknown as typeof organizations);
        if (postContent.length)
          setBlogItems(postContent as unknown as typeof posts);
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
