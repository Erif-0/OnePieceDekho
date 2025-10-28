import { jwtDecode } from 'jwt-decode';

const STORAGE_KEY = 'opdekho_watched';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
let cachedData = null;
let lastSync = 0;

export const syncWithGoogleDrive = async (credential) => {
  const now = Date.now();
  
  // Return cached data if within cache duration
  if (cachedData && (now - lastSync < CACHE_DURATION)) {
    return true;
  }

  try {
    const { email } = jwtDecode(credential);
    const localData = getAllWatchedFromLocal();
    const fileName = `${STORAGE_KEY}_${email}.json`;

    // Check if file exists and get its data
    const existingFile = await findFile(fileName, credential);
    
    if (existingFile) {
      const driveData = await fetchDriveData(existingFile.id, credential);
      if (driveData) {
        const mergedData = mergeWatchedData(localData, driveData);
        setAllWatchedToLocal(mergedData);
        await updateFile(existingFile.id, mergedData, credential);
      }
    } else {
      await createFile(localData, fileName, credential);
    }

    // Update cache
    cachedData = localData;
    lastSync = now;
    return true;
  } catch (error) {
    console.error('Sync error:', error);
    return false;
  }
};

const findFile = async (fileName, token) => {
  const query = encodeURIComponent(`name='${fileName}' and 'appDataFolder' in parents`);
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&spaces=appDataFolder&fields=files(id,name)`,
    {
      headers: { Authorization: `Bearer ${token}` }
    }
  );
  
  if (!response.ok) return null;
  const { files } = await response.json();
  return files[0];
};

const fetchDriveData = async (fileId, token) => {
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` }
    }
  );
  
  return response.ok ? response.json() : null;
};

const createFile = async (data, fileName, token) => {
  const metadata = {
    name: fileName,
    parents: ['appDataFolder']
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([JSON.stringify(data)], { type: 'application/json' }));

  await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form
    }
  );
};

const updateFile = async (fileId, data, token) => {
  await fetch(
    `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    }
  );
};

const mergeWatchedData = (localData, driveData) => {
  const merged = { ...localData };
  Object.entries(driveData).forEach(([key, timestamp]) => {
    if (!localData[key] || timestamp > localData[key]) {
      merged[key] = timestamp;
    }
  });
  return merged;
};

export const getAllWatchedFromLocal = () => {
  if (typeof window === 'undefined') return {};
  
  // Use cached data if available
  if (cachedData) return cachedData;

  const watched = {};
  const storage = window.localStorage;
  const len = storage.length;

  for (let i = 0; i < len; i++) {
    const key = storage.key(i);
    if (key?.includes('-')) {
      watched[key] = storage.getItem(key);
    }
  }

  cachedData = watched;
  return watched;
};

export const setAllWatchedToLocal = (data) => {
  if (typeof window === 'undefined') return;
  
  const storage = window.localStorage;
  const currentKeys = Object.keys(getAllWatchedFromLocal());
  
  // Remove old keys
  currentKeys.forEach(key => {
    if (!data[key]) storage.removeItem(key);
  });

  // Set new data
  Object.entries(data).forEach(([key, value]) => {
    if (value !== storage.getItem(key)) {
      storage.setItem(key, value);
    }
  });

  // Update cache
  cachedData = data;
  lastSync = Date.now();
}; 