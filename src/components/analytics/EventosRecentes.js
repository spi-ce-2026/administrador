import { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { analyticsService } from '../../services/analyticsService';


function formatarData(valor) {
  if (!valor) return '—';
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return valor;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function coresStatus(status, tema) {
  if (status === 'PROCESSADO') return { fundo: tema.sucessoFundo, texto: tema.sucessoTexto };
  if (status === 'FALHA') return { fundo: tema.perigoFundo, texto: tema.perigo };
  return { fundo: tema.alertaFundo, texto: tema.alerta };
}

// Lista os eventos de GET /admin/logs (página do Spring), mais novos primeiro.
// tamanho: quantos eventos por página.
// onVerTodos: se vier, mostra o link "Ver todos" no lugar de "Carregar mais" (uso no dashboard).
// recarregarEm: mude o valor para forçar recarregar (ex.: pull-to-refresh do dashboard).
export default function EventosRecentes({ tamanho = 10, onVerTodos, recarregarEm, style }) {
  const tema = useTheme();
  const [eventos, setEventos] = useState([]);
  const [pagina, setPagina] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  async function carregar(page = 0) {
    setCarregando(true);
    setErro(null);
    try {
      const resp = await analyticsService.listarEventos({ page, size: tamanho });
      setEventos((atuais) => (page === 0 ? resp.content : [...atuais, ...resp.content]));
      setPagina(resp);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar(0);
  }, [recarregarEm]);

  return (
    <View style={[styles.card, { backgroundColor: tema.card, borderColor: tema.borda }, style]}>
      <View style={styles.cabecalho}>
        <Text style={[styles.titulo, { color: tema.texto }]}>Eventos recentes</Text>
        {onVerTodos ? (
          <Pressable onPress={onVerTodos} hitSlop={10} accessibilityRole="link">
            <Text style={[styles.link, { color: tema.primaria }]}>
              Ver todos{pagina ? ` (${pagina.totalElements})` : ''}
            </Text>
          </Pressable>
        ) : pagina ? (
          <Text style={{ color: tema.textoSuave, fontSize: 12 }}>{pagina.totalElements} no total</Text>
        ) : null}
      </View>

      {erro ? (
        <View style={styles.centro}>
          <Text style={{ color: tema.perigo, fontSize: 13, textAlign: 'center' }}>{erro}</Text>
          <Pressable onPress={() => carregar(0)} accessibilityRole="button">
            <Text style={[styles.link, { color: tema.primaria }]}>Tentar de novo</Text>
          </Pressable>
        </View>
      ) : carregando && eventos.length === 0 ? (
        <View style={styles.centro}>
          <ActivityIndicator color={tema.primaria} />
        </View>
      ) : eventos.length === 0 ? (
        <Text style={{ color: tema.textoSuave, fontSize: 13, textAlign: 'center', paddingVertical: 16 }}>
          Nenhum evento registrado.
        </Text>
      ) : (
        eventos.map((ev, i) => {
          const cor = coresStatus(ev.statusProcessamento, tema);
          return (
            <View
              key={ev.id ?? ev.eventoUuid}
              style={[styles.item, i > 0 && { borderTopWidth: 1, borderTopColor: tema.divisor }]}
            >
              <View style={styles.linha}>
                <Text style={[styles.tipo, { color: tema.texto }]} numberOfLines={1}>{ev.tipoEvento}</Text>
                <View style={[styles.badge, { backgroundColor: cor.fundo }]}>
                  <Text style={{ color: cor.texto, fontSize: 11, fontWeight: '600' }}>{ev.statusProcessamento}</Text>
                </View>
              </View>
              <Text style={{ color: tema.textoSuave, fontSize: 12 }}>
                {ev.servicoOrigem} · recebido {formatarData(ev.recebidoEm)}
                {ev.tentativas > 1 ? ` · ${ev.tentativas} tentativas` : ''}
              </Text>
              {ev.erro ? (
                <Text style={{ color: tema.perigo, fontSize: 12 }} numberOfLines={2}>{ev.erro}</Text>
              ) : null}
            </View>
          );
        })
      )}

      {!onVerTodos && pagina && !pagina.last && !erro ? (
        <Pressable
          onPress={() => carregar(pagina.number + 1)}
          disabled={carregando}
          accessibilityRole="button"
          style={styles.mais}
        >
          {carregando ? (
            <ActivityIndicator color={tema.primaria} />
          ) : (
            <Text style={[styles.link, { color: tema.primaria }]}>Carregar mais</Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 14 },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  titulo: { fontSize: 15, fontWeight: '600' },
  centro: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  item: { paddingVertical: 10, gap: 3 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tipo: { flex: 1, fontSize: 14, fontWeight: '500' },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  link: { fontSize: 13, fontWeight: '600' },
  mais: { alignItems: 'center', paddingTop: 10 },
});
