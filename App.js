import React, { useState, useContext } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ThemeProvider } from './src/context/ThemeContext';
import HomeScreen from './src/components/screens/homeScreen';
import CreateNote from './src/components/screens/createNote';
import EditNote from './src/components/screens/editNote';
import ThemeContext from './src/context/ThemeContext';

function AppInner() {
  const { styles: theme, toggleTheme, theme: themeName } = useContext(ThemeContext);
  const [screen, setScreen] = useState('Home');
  const [selected, setSelected] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const goHome = () => { setSelected(null); setScreen('Home'); setRefreshKey(k => k + 1); };
  const goCreate = () => setScreen('Create');
  const goEdit = (note) => { setSelected(note); setScreen('Edit'); };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}> 
      <View style={[styles.hero, { backgroundColor: theme.card, shadowColor: theme.shadow }]}> 
        <TouchableOpacity onPress={toggleTheme} style={styles.themeToggleTopRight}>
          <Text style={{ fontSize: 18 }}>{themeName === 'light' ? '🌙' : '☀️'}</Text>
        </TouchableOpacity>

        <View style={styles.heroInner}>
          <Text style={[styles.heroTitle, { color: theme.text }]}>Notes</Text>
          <Text style={[styles.heroSubtitle, { color: theme.subtle }]}>All your ideas, quickly captured</Text>
        </View>
      </View>

      {screen === 'Home' && <HomeScreen onCreate={goCreate} onEdit={goEdit} refreshKey={refreshKey} />}
      {screen === 'Create' && <CreateNote onSaved={goHome} onCancel={goHome} />}
      {screen === 'Edit' && <EditNote note={selected} onSaved={goHome} onCancel={goHome} />}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  hero: { height: 160, paddingHorizontal: 20, justifyContent: 'flex-end', paddingBottom: 18, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, elevation: 6 },
  heroInner: { alignItems: 'center' },
  heroTitle: { fontSize: 36, fontWeight: '900', letterSpacing: 0.6 },
  heroSubtitle: { marginTop: 6, fontSize: 14, fontWeight: '600', opacity: 0.95 },
  themeToggleTopRight: { position: 'absolute', right: 16, top: 16, padding: 8 },
  themeToggle: { padding: 6 }
});
