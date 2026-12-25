import { createContext, useContext } from 'react';

// Lets the host app (which has no URL router yet) take over navigation to other people's screens.
export const ModuleContext = createContext({});
export const useModuleActions = () => useContext(ModuleContext);
