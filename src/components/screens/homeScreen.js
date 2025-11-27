import React, { useEffect, useState, useContext } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert, Pressable, ScrollView } from 'react-native';
import notesStorage, { getRecentSearches, addRecentSearch, clearRecentSearches, removeRecentSearch } from '../../storage/notesStorage';
import ConfirmModal from '../ConfirmModal';
import ThemeContext from '../../context/ThemeContext';

export default function HomeScreen({ onCreate, onEdit, refreshKey }) {
  const { styles: theme } = useContext(ThemeContext);
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // { type: 'deleteNote'|'clearRecent'|'removeRecent', payload }
  const [confirmTitle, setConfirmTitle] = useState('Confirm');
  const [confirmMessage, setConfirmMessage] = useState('');

  const load = async () => {
    const all = await notesStorage.getAllNotes();
    setNotes(all);
    const recent = await getRecentSearches();
    setRecentSearches(recent);
  };

  useEffect(() => { load(); }, [refreshKey]);

  const remove = (id) => {
    setPendingAction({ type: 'deleteNote', payload: id });
    setConfirmTitle('Delete note');
    setConfirmMessage('Are you sure you want to delete this note? This action cannot be undone.');
    setConfirmVisible(true);
  };

  const filtered = notes.filter(n => {
    const k = search.toLowerCase();
    return !k || (n.title || '').toLowerCase().includes(k) || (n.content || '').toLowerCase().includes(k);
  });

  const onSubmitSearch = async () => {
    const kw = (search || '').trim();
    if (!kw) return;
    const next = await addRecentSearch(kw);
    setRecentSearches(next);
    // no need to re-load notes; filtered is reactive to `search`
  };

  const onClearRecent = async () => {
    setPendingAction({ type: 'clearRecent' });
    setConfirmTitle('Clear recent searches');
    setConfirmMessage('Remove all recent search history?');
    setConfirmVisible(true);
  };

  const onRequestRemoveRecent = (keyword) => {
    setPendingAction({ type: 'removeRecent', payload: keyword });
    setConfirmTitle('Remove saved search');
    setConfirmMessage(`Remove "${keyword}" from recent searches?`);
    setConfirmVisible(true);
  };

  const renderItem = ({ item }) => (
    <Pressable android_ripple={{ color: '#ddd' }} onPress={() => onEdit(item)} style={({pressed})=>[localStyles.card, { backgroundColor: theme.card, opacity: pressed ? 0.92 : 1 }]}> 
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[localStyles.noteTitle, { color: theme.text }]} numberOfLines={1}>{item.title || 'Untitled'}</Text>
        <Text style={[localStyles.date, { color: theme.subtle }]}>{item.date}</Text>
      </View>
      <Text style={[localStyles.content, { color: theme.text }]} numberOfLines={2}>{item.content}</Text>
      <View style={localStyles.cardFooter}>
        <TouchableOpacity onPress={() => onEdit(item)} style={localStyles.footerBtn}>
          <Text style={{ color: theme.primary, fontWeight: '600' }}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => remove(item.id)} style={localStyles.footerBtn}>
          <Text style={{ color: theme.danger, fontWeight: '600' }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );

  return (
    <View style={[localStyles.container, { backgroundColor: theme.background }]}> 
      <View style={localStyles.searchRow}>
        <View style={[localStyles.searchBox, { backgroundColor: theme.card }] }>
          <Text style={[localStyles.searchIcon, { color: theme.subtle }]}>🔍</Text>
          <TextInput
            placeholder="Search notes"
            placeholderTextColor={theme.subtle}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={onSubmitSearch}
            returnKeyType="search"
            style={[localStyles.searchInput, { color: theme.text }]}
          />
        </View>

        {recentSearches.length > 0 && !search.trim() ? (
          <View style={localStyles.recentWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8 }}>
                {recentSearches.map((s, i) => (
                  <View key={s + i} style={{ marginRight: 8, flexDirection: 'row', alignItems: 'center' }}>
                    <Pressable onPress={async () => {
                        setSearch(s);
                        const next = await addRecentSearch(s);
                        setRecentSearches(next);
                      }} style={({pressed})=>[
                      localStyles.chip,
                      { backgroundColor: pressed ? theme.recentChipBgPressed : theme.recentChipBg }
                    ]}>
                      <Text style={{ color: theme.recentChipText }}>{s}</Text>
                    </Pressable>

                    <TouchableOpacity onPress={() => onRequestRemoveRecent(s)} style={localStyles.chipDelete}>
                      <Text style={{ color: theme.subtle, fontSize: 12 }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
            </ScrollView>
            <TouchableOpacity onPress={onClearRecent} style={{ paddingHorizontal: 12 }}>
              <Text style={{ color: theme.subtle }}>Clear</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: theme.spacing }}
        ListEmptyComponent={() => (
          <View style={{ padding: 30, alignItems: 'center' }}>
            <Text style={{ color: theme.subtle }}>No notes yet — tap + to add one.</Text>
          </View>
        )}
      />

      <TouchableOpacity onPress={onCreate} activeOpacity={0.9} style={[localStyles.fab, { backgroundColor: theme.primary, shadowColor: theme.shadow }]}>
        <Text style={localStyles.fabIcon}>＋</Text>
      </TouchableOpacity>

      <ConfirmModal
        visible={confirmVisible}
        title={confirmTitle}
        message={confirmMessage}
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={() => { setConfirmVisible(false); setPendingAction(null); }}
        onConfirm={async () => {
          if (!pendingAction) { setConfirmVisible(false); return; }
          const { type, payload } = pendingAction;
          try {
            if (type === 'deleteNote') {
              await notesStorage.deleteNote(payload);
              await load();
            } else if (type === 'clearRecent') {
              await clearRecentSearches();
              setRecentSearches([]);
            } else if (type === 'removeRecent') {
              await removeRecentSearch(payload);
              const next = await getRecentSearches();
              setRecentSearches(next);
            }
          } catch (e) {
            console.warn('confirm action error', e);
          }
          setPendingAction(null);
          setConfirmVisible(false);
        }}
      />
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: { flex: 1 },
  searchRow: { paddingHorizontal: 16, paddingTop: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 999, elevation: 2, shadowOpacity: 0.08, shadowRadius: 8 },
  searchIcon: { marginRight: 8, fontSize: 18 },
  searchInput: { flex: 1, fontSize: 16 },
  card: { padding: 14, borderRadius: 14, marginBottom: 12, elevation: 3, shadowOpacity: 0.08, shadowRadius: 6 },
  noteTitle: { fontSize: 16, fontWeight: '700' },
  date: { fontSize: 12, opacity: 0.9 },
  content: { marginTop: 8, fontSize: 14, opacity: 0.95 },
  cardFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  footerBtn: { marginLeft: 14 },
  fab: { position: 'absolute', right: 20, bottom: 28, width: 62, height: 62, borderRadius: 32, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOpacity: 0.2, shadowRadius: 8 },
  fabIcon: { color: '#fff', fontSize: 30, lineHeight: 30 }
  ,
  chipDelete: { marginLeft: -10, padding: 6 }
});
