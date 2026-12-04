import React, { createContext, useContext, useEffect, useState } from "react";

export type FontScale = "normal" | "large" | "xlarge";

export interface AccessibilitySettings {
  highContrast: boolean;
  fontScale: FontScale;
  readingMode: boolean;
  reduceMotion: boolean;
}

interface AccessibilityContextValue extends AccessibilitySettings {
  setHighContrast: (value: boolean) => void;
  setFontScale: (value: FontScale) => void;
  setReadingMode: (value: boolean) => void;
  setReduceMotion: (value: boolean) => void;
  resetAccessibility: () => void;
  hasCustomAccessibility: boolean;
}

const STORAGE_KEY = "studysync_accessibility";

const DEFAULT_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  fontScale: "normal",
  readingMode: false,
  reduceMotion: false,
};

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(
  undefined
);

function loadStoredSettings(): AccessibilitySettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      highContrast: Boolean(parsed.highContrast),
      fontScale:
        parsed.fontScale === "large" || parsed.fontScale === "xlarge"
          ? parsed.fontScale
          : "normal",
      readingMode: Boolean(parsed.readingMode),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(loadStoredSettings);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("high-contrast", settings.highContrast);
    root.classList.toggle("font-large", settings.fontScale === "large");
    root.classList.toggle("font-xlarge", settings.fontScale === "xlarge");
    root.classList.toggle("reading-mode", settings.readingMode);
    root.classList.toggle("reduce-motion", settings.reduceMotion);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors in restricted/private environments
    }
  }, [settings]);

  const value: AccessibilityContextValue = {
    ...settings,
    setHighContrast: (highContrast) =>
      setSettings((prev) => ({ ...prev, highContrast })),
    setFontScale: (fontScale) => setSettings((prev) => ({ ...prev, fontScale })),
    setReadingMode: (readingMode) =>
      setSettings((prev) => ({ ...prev, readingMode })),
    setReduceMotion: (reduceMotion) =>
      setSettings((prev) => ({ ...prev, reduceMotion })),
    resetAccessibility: () => setSettings(DEFAULT_SETTINGS),
    hasCustomAccessibility:
      settings.highContrast ||
      settings.fontScale !== "normal" ||
      settings.readingMode ||
      settings.reduceMotion,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return ctx;
}
