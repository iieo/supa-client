import { Store } from "@tauri-apps/plugin-store";

export type SavedConnection = {
  id: string;
  name: string;
  url: string;
  anonKey: string;
  createdAt: string;
  lastUsed?: string;
};

const STORE_FILE = "connections.json";
const CONNECTIONS_KEY = "saved_connections";

let store: Store | null = null;

const getStore = async (): Promise<Store> => {
  if (!store) {
    store = await Store.load(STORE_FILE);
  }
  return store;
};

export const getSavedConnections = async (): Promise<SavedConnection[]> => {
  try {
    const storeInstance = await getStore();
    const connections = await storeInstance.get<SavedConnection[]>(CONNECTIONS_KEY);
    return connections || [];
  } catch (error) {
    console.error("Failed to get saved connections:", error);
    return [];
  }
};

export const saveConnection = async (connection: Omit<SavedConnection, "id" | "createdAt">): Promise<void> => {
  const storeInstance = await getStore();
  const connections = await getSavedConnections();

  const newConnection: SavedConnection = {
    ...connection,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const updatedConnections = [...connections, newConnection];
  await storeInstance.set(CONNECTIONS_KEY, updatedConnections);
  await storeInstance.save();
};

export const updateConnectionLastUsed = async (id: string): Promise<void> => {
  const storeInstance = await getStore();
  const connections = await getSavedConnections();

  const updatedConnections = connections.map((conn) =>
    conn.id === id ? { ...conn, lastUsed: new Date().toISOString() } : conn
  );

  await storeInstance.set(CONNECTIONS_KEY, updatedConnections);
  await storeInstance.save();
};

export const deleteConnection = async (id: string): Promise<void> => {
  const storeInstance = await getStore();
  const connections = await getSavedConnections();

  const updatedConnections = connections.filter((conn) => conn.id !== id);
  await storeInstance.set(CONNECTIONS_KEY, updatedConnections);
  await storeInstance.save();
};

export const updateConnectionName = async (id: string, name: string): Promise<void> => {
  const storeInstance = await getStore();
  const connections = await getSavedConnections();

  const updatedConnections = connections.map((conn) => (conn.id === id ? { ...conn, name } : conn));

  await storeInstance.set(CONNECTIONS_KEY, updatedConnections);
  await storeInstance.save();
};
