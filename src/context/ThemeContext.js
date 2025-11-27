import React, { createContext, useState } from 'react';

export const ThemeContext = createContext();

const light = {
  background: '#F6F7FB',
  text: '#1F2D3D',
  card: '#FFFFFF',
  primary: '#0066FF',
  accent: '#7C4DFF',
  danger: '#E53935',
  subtle: '#7A8A99',
  shadow: '#000',
  spacing: 12,
  radius: 12
};

const dark = {
  background: '#0B0F14',
  text: '#E6EEF3',
  card: '#0F161B',
  primary: '#4DA6FF',
  accent: '#9B7CFF',
  danger: '#FF8A80',
  subtle: '#9AA9B6',
  shadow: '#000',
  spacing: 12,
  radius: 12
};

// recent-search chip color variants
light.recentChipBg = '#EEF4FF';
light.recentChipText = '#084CBF';
light.recentChipBgPressed = '#D9E8FF';

dark.recentChipBg = '#122029';
dark.recentChipText = '#BEE6FF';
dark.recentChipBgPressed = '#0F1A23';

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => setTheme(t => (t === 'light' ? 'dark' : 'light'));

  const styles = theme === 'light' ? light : dark;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, styles }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
