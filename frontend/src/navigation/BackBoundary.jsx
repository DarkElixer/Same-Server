import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";

const SheetStack = createContext(null);

// React Router supports one blocker. A player and all its nested sheets share
// it, while sheets outside a player create their own boundary when opened.
export function BackBoundary({ fallback, children }) {
  const stack = useRef([]);
  const entry = useRef(window.history.state?.idx);
  const dismiss = useRef(null);
  const blocker = useBlocker(({ historyAction }) => {
    if (historyAction !== "POP" || !(window.history.state?.idx < entry.current)) return false;
    const sheet = stack.current.at(-1);
    dismiss.current = sheet ? () => sheet.current?.close() : fallback?.();
    return Boolean(dismiss.current);
  });

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    const close = dismiss.current;
    dismiss.current = null;
    blocker.reset();
    close?.();
  }, [blocker]);

  return <SheetStack.Provider value={stack}>{children}</SheetStack.Provider>;
}

function RegisterSheet({ actions, children }) {
  const stack = useContext(SheetStack);
  useLayoutEffect(() => {
    stack.current.push(actions);
    return () => {
      stack.current = stack.current.filter(item => item !== actions);
    };
  }, [actions, stack]);
  return children;
}

export function SheetLayer({ actions, children }) {
  const stack = useContext(SheetStack);
  const layer = <RegisterSheet actions={actions}>{children}</RegisterSheet>;
  return stack ? layer : <BackBoundary>{layer}</BackBoundary>;
}
