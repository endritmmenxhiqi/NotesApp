import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = 'NOTES_v1';
const RECENT_SEARCHES_KEY = 'RECENT_SEARCHES_v1';

const readAll = async () => {
  try {
    const raw = await AsyncStorage.getItem(NOTES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('readAll error', e);
    return [];
  }
};

const writeAll = async (notes) => {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return true;
  } catch (e) {
    console.warn('writeAll error', e);
    return false;
  }
};

const generateId = () => Date.now().toString() + Math.random().toString(36).slice(2);

export const getAllNotes = async () => {
  return await readAll();
};

export const addNote = async ({ title, content }) => {
  const notes = await readAll();
  const newNote = {
    id: generateId(),
    title: title || 'Untitled',
    content: content || '',
    date: new Date().toLocaleString()
  };
  const next = [newNote, ...notes];
  await writeAll(next);
  return newNote;
};

export const updateNote = async (id, { title, content }) => {
  const notes = await readAll();
  const next = notes.map(n => (n.id === id ? { ...n, title, content } : n));
  await writeAll(next);
  return next.find(n => n.id === id);
};

export const deleteNote = async (id) => {
  const notes = await readAll();
  const next = notes.filter(n => n.id !== id);
  await writeAll(next);
  return true;
};

export const searchNotes = async (keyword) => {
  const notes = await readAll();
  if (!keyword) return notes;
  const k = keyword.toLowerCase();
  return notes.filter(n => (n.title || '').toLowerCase().includes(k) || (n.content || '').toLowerCase().includes(k));
};

// Recent searches persistence (simple LRU up to `limit` items)
export const getRecentSearches = async () => {
  try {
    const raw = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('getRecentSearches error', e);
    return [];
  }
};

export const addRecentSearch = async (keyword, limit = 8) => {
  if (!keyword) return [];
  try {
    const raw = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    let list = raw ? JSON.parse(raw) : [];
    // remove existing occurrence
    list = list.filter(s => s !== keyword);
    // add to front
    list.unshift(keyword);
    // trim
    list = list.slice(0, limit);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(list));
    return list;
  } catch (e) {
    console.warn('addRecentSearch error', e);
    return [];
  }
};

export const clearRecentSearches = async () => {
  try {
    await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
    return true;
  } catch (e) {
    console.warn('clearRecentSearches error', e);
    return false;
  }
};

export const removeRecentSearch = async (keyword) => {
  if (!keyword) return false;
  try {
    const raw = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    let list = raw ? JSON.parse(raw) : [];
    const next = list.filter(s => s !== keyword);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    return true;
  } catch (e) {
    console.warn('removeRecentSearch error', e);
    return false;
  }
};

export default {
  getAllNotes,
  addNote,
  updateNote,
  deleteNote,
  searchNotes
};
