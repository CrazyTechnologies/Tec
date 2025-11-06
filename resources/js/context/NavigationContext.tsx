import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

interface Permission {
  id: number;
  name: string;
}

interface NavigationAction {
  id: number;
  permission_action?: Permission;
}

interface Navigation {
  id: number;
  name: string;
  url?: string;
  icon?: string;
  parent_id?: number | null;
  children?: Navigation[];
  actions?: NavigationAction[];
  selected?: boolean;
}

interface NavigationContextType {
  navigations: Navigation[];
  loading: boolean;
  refreshNavigations: () => void;
}

const NavigationContext = createContext<NavigationContextType>({
  navigations: [],
  loading: false,
  refreshNavigations: () => {},
});

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [navigations, setNavigations] = useState<Navigation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNavigations = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/user/navigation');
      setNavigations(res.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNavigations();
  }, []);

  return (
    <NavigationContext.Provider
      value={{ navigations, loading, refreshNavigations: fetchNavigations }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = () => useContext(NavigationContext);
