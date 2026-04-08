import { createContext, useContext, useState, lazy, Suspense } from "react";

const AIChatPanelSheetLazy = lazy(() =>
  import("./AIChatPanel").then((m) => ({ default: m.AIChatPanelSheet }))
);

interface AIChatPanelContextType {
  isOpen: boolean;
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
}

const AIChatPanelContext = createContext<AIChatPanelContextType>({
  isOpen: false,
  openPanel: () => {},
  closePanel: () => {},
  togglePanel: () => {},
});

export const useAIChatPanel = () => useContext(AIChatPanelContext);

export function AIChatPanelProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <AIChatPanelContext.Provider
      value={{
        isOpen,
        openPanel: () => setIsOpen(true),
        closePanel: () => setIsOpen(false),
        togglePanel: () => setIsOpen((v) => !v),
      }}
    >
      {children}
      <Suspense fallback={null}>
        <AIChatPanelSheetLazy />
      </Suspense>
    </AIChatPanelContext.Provider>
  );
}
