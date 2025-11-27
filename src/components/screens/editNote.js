import React, { useState, useContext, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import notesStorage from '../../storage/notesStorage';
import ThemeContext from '../../context/ThemeContext';

export default function EditNote({ note, onSaved, onCancel }) {
  const { styles: theme } = useContext(ThemeContext);
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');

  useEffect(() => {
    setTitle(note?.title || '');
    setContent(note?.content || '');
  }, [note]);

  const save = async () => {
    if (!note) return;
    if (!title.trim() && !content.trim()) return Alert.alert('Please add a title or some content');
    await notesStorage.updateNote(note.id, { title: title.trim(), content: content.trim() });
    onSaved && onSaved();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, backgroundColor: theme.background }} contentContainerStyle={{ padding: theme.spacing }}>
        <Text style={[localStyles.heading, { color: theme.text }]}>Edit Note</Text>

        <View style={[localStyles.inputWrap, { backgroundColor: theme.card }] }>
          <TextInput placeholder="Title" placeholderTextColor={theme.subtle} value={title} onChangeText={setTitle} style={[localStyles.input, { color: theme.text }]} />
        </View>

        <View style={[localStyles.inputWrap, { backgroundColor: theme.card, minHeight: 180 }] }>
          <TextInput placeholder="Write something..." placeholderTextColor={theme.subtle} value={content} onChangeText={setContent} style={[localStyles.textarea, { color: theme.text }]} multiline />
        </View>

        <View style={localStyles.actionsRow}>
          <TouchableOpacity onPress={save} activeOpacity={0.9} style={[localStyles.primaryBtn, { backgroundColor: theme.primary, shadowColor: theme.shadow }]}>
            <Text style={localStyles.primaryBtnText}>Update</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onCancel} style={[localStyles.ghostBtn, { borderColor: theme.subtle }]}> 
            <Text style={[localStyles.ghostBtnText, { color: theme.text }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: '800', marginBottom: 14 },
  inputWrap: { borderRadius: 12, padding: 12, marginBottom: 12, elevation: 2 },
  input: { fontSize: 16 },
  textarea: { fontSize: 16, minHeight: 120, textAlignVertical: 'top' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  primaryBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginRight: 8, elevation: 3 },
  primaryBtnText: { color: '#fff', fontWeight: '700' },
  ghostBtn: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1, justifyContent: 'center' },
  ghostBtnText: { fontWeight: '700' }
});
