import { useEffect, useState } from "react";
import { store } from "./store";
import { Client, Delivery, Plate, User } from "./types";

function useStoreSlice<T>(getter: () => T): [T, () => void] {
  const [value, setValue] = useState<T>(getter());
  useEffect(() => {
    const handler = () => setValue(getter());
    window.addEventListener("pp:store-update", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("pp:store-update", handler);
      window.removeEventListener("storage", handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [value, () => setValue(getter())];
}

export const useClients = () => useStoreSlice<Client[]>(() => store.getClients())[0];
export const usePlates = () => useStoreSlice<Plate[]>(() => store.getPlates())[0];
export const useDeliveries = () => useStoreSlice<Delivery[]>(() => store.getDeliveries())[0];
export const useUsers = () => useStoreSlice<User[]>(() => store.getUsers())[0];
