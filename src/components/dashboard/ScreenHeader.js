import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import ThemeToggleButton from '../ThemeToggleButton';

// direita: ações extras, exibidas antes do botão de tema.
// children: conteúdo abaixo do título (ex.: abas), encostado na base do header.
export default function ScreenHeader({ titulo, subtitulo, onVoltar, direita, children }) {
  const tema = useTheme();
  return (
    <View
      style={[
        styles.header,
        { backgroundColor: tema.header },
        children ? { paddingBottom: 0 } : null,
      ]}
    >
      <View style={styles.linha}>
        <View style={styles.textos}>
          {onVoltar ? (
            <Pressable
              onPress={onVoltar}
              hitSlop={12}
              style={styles.voltar}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color={tema.headerTexto} />
            </Pressable>
          ) : null}
          {subtitulo ? (
            <Text style={[styles.subtitulo, { color: tema.headerSubtexto }]}>{subtitulo}</Text>
          ) : null}
          <Text style={[styles.titulo, { color: tema.headerTexto }]}>{titulo}</Text>
        </View>
        <View style={styles.acoes}>
          {direita}
          <ThemeToggleButton />
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 },
  linha: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  textos: { flex: 1 },
  acoes: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  voltar: { marginBottom: 8, alignSelf: 'flex-start' },
  subtitulo: { fontSize: 14 },
  titulo: { fontSize: 26, fontWeight: '700', marginTop: 2 },
});