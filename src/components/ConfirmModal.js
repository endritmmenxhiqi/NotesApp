import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ThemeContext from '../context/ThemeContext';
import { useContext } from 'react';

export default function ConfirmModal({ visible, title = 'Confirm', message = '', onConfirm, onCancel, confirmText = 'Delete', cancelText = 'Cancel' }) {
  const { styles: theme } = useContext(ThemeContext);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={localStyles.overlay}>
        <View style={[localStyles.card, { backgroundColor: theme.card, shadowColor: theme.shadow }]}> 
          <Text style={[localStyles.title, { color: theme.text }]}>{title}</Text>
          {message ? <Text style={[localStyles.message, { color: theme.subtle }]}>{message}</Text> : null}

          <View style={localStyles.actions}>
            <TouchableOpacity onPress={onCancel} style={[localStyles.btn, { backgroundColor: theme.background, borderColor: theme.subtle, borderWidth: 1 }]}>
              <Text style={{ color: theme.text, fontWeight: '700' }}>{cancelText}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onConfirm} style={[localStyles.btn, { backgroundColor: theme.danger }] }>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const localStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, padding: 18, borderRadius: 14, elevation: 8 },
  title: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  message: { fontSize: 14, marginBottom: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  btn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, marginLeft: 10 }
});
