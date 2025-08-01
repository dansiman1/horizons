import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

const getInitialData = (key, fallback) => {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return fallback;
  }
};

export const DataProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    const allKeys = Object.keys(localStorage);
    const initialData = {};
    allKeys.forEach(key => {
      if (key.startsWith('mochinios_')) {
        initialData[key] = getInitialData(key, []);
      }
    });
    // Ensure all expected data collections are initialized as empty arrays if not present
    const defaultCollections = [
      'mochinios_inventario',
      'mochinios_clientes',
      'mochinios_pedidos',
      'mochinios_cxc',
      'mochinios_cxp',
      'mochinios_cuentas_bancarias',
      'mochinios_transacciones_financieras',
      'mochinios_proveedores',
      'mochinios_usuarios',
      'mochinios_traspasos',
      'mochinios_categorias_gastos',
    ];
    defaultCollections.forEach(key => {
      if (!initialData[key]) {
        initialData[key] = [];
      }
    });
    return initialData;
  });

  const crud = useCallback((key) => {
    const storageKey = `mochinios_${key}`;
    
    // Ensure `items` always reflects the current state in `data`
    const items = data[storageKey] || [];

    const setItems = (newItems) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(newItems));
        setData(prevData => ({ ...prevData, [storageKey]: newItems }));
      } catch (error) {
        console.error(`Error setting localStorage key "${storageKey}":`, error);
      }
    };

    const addItem = (item) => {
      const newItem = { ...item, id: new Date().getTime() + Math.random() }; // Added Math.random for higher uniqueness
      setItems([...items, newItem]);
      return newItem;
    };

    const updateItem = (id, updatedItem) => {
      const newItems = items.map((item) =>
        item.id === id ? { ...item, ...updatedItem } : item
      );
      setItems(newItems);
      // Return the updated item for immediate use if needed
      return { ...updatedItem, id };
    };

    const deleteItem = (id) => {
      const newItems = items.filter((item) => item.id !== id);
      setItems(newItems);
    };
    
    const getItemById = (id) => {
        return items.find(item => item.id === id);
    };

    const refreshData = () => {
        const freshData = getInitialData(storageKey, []);
        setData(prevData => ({ ...prevData, [storageKey]: freshData }));
    };

    return { items, addItem, updateItem, deleteItem, getItemById, setItems, refreshData };
  }, [data]); // Depend on `data` to ensure `items` is always fresh

  // Re-fetch all data on mount to ensure initial state consistency
  useEffect(() => {
    const allKeys = Object.keys(localStorage);
    const updatedInitialData = {};
    allKeys.forEach(key => {
      if (key.startsWith('mochinios_')) {
        updatedInitialData[key] = getInitialData(key, []);
      }
    });
    const defaultCollections = [
      'mochinios_inventario', 'mochinios_clientes', 'mochinios_pedidos',
      'mochinios_cxc', 'mochinios_cxp', 'mochinios_cuentas_bancarias',
      'mochinios_transacciones_financieras', 'mochinios_proveedores',
      'mochinios_usuarios', 'mochinios_traspasos', 'mochinios_categorias_gastos'
    ];
    defaultCollections.forEach(key => {
        if (!updatedInitialData[key]) {
            updatedInitialData[key] = [];
        }
    });
    setData(updatedInitialData);
  }, []); // Run only once on mount

  return (
    <DataContext.Provider value={{ crud, data }}>
      {children}
    </DataContext.Provider>
  );
};