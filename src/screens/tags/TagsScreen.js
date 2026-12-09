import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette, useTheme, useThemeControls } from '../../theme';
import ScreenHeader from '../../components/dashboard/ScreenHeader';
import {
  buscarTags,
  criarTag,
  atualizarTag,
  removerTag,
} from '../../services/tagService';

const CATEGORIAS_INICIAIS = ['Hard Skill', 'Soft Skill', 'Marketing', 'Tecnologia', 'Negócios'];

export default function TagsScreen({ navigation }) {
  const [tags, setTags] = useState([]);
  const [categorias, setCategorias] = useState(CATEGORIAS_INICIAIS);
  const [categoriasExcluidas, setCategoriasExcluidas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('TODAS');
  const [filtroCategoria, setFiltroCategoria] = useState('TODAS');

  const [modalCategoriaVisivel, setModalCategoriaVisivel] = useState(false);
  const [buscaCategoriaModal, setBuscaCategoriaModal] = useState('');

  const [modalTrocarCategoriaDetalhe, setModalTrocarCategoriaDetalhe] = useState(false);
  const [criandoCatDetalhe, setCriandoCatDetalhe] = useState(false);
  const [novaCatDetalheTexto, setNovaCatDetalheTexto] = useState('');

  const [modalGavetaVisivel, setModalGavetaVisivel] = useState(false);
  const [tagEmEdicao, setTagEmEdicao] = useState(null);
  const [nomeTag, setNomeTag] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Hard Skill');
  const [criandoCategoria, setCriandoCategoria] = useState(false);
  const [novaCategoriaTexto, setNovaCategoriaTexto] = useState('');

  const [tagDetalheId, setTagDetalheId] = useState(null);
  const [modalRemocaoVisivel, setModalRemocaoVisivel] = useState(false);

  const tema = useTheme();
  const { modoEscuro } = useThemeControls();

  const cores = {
    fundo: tema.fundo || (modoEscuro ? '#120726' : '#FFFFFF'),
    titulo: tema.texto || (modoEscuro ? '#FFFFFF' : '#1E0A3C'),
    textoSecundario: tema.textoSecundario || (modoEscuro ? 'rgba(239, 230, 255, 0.72)' : 'rgba(30, 10, 60, 0.68)'),
    buscaFundo: tema.card || (modoEscuro ? '#21113F' : '#FFFFFF'),
    buscaBorda: modoEscuro ? '#3A0F8A' : '#EFE6FF',
    buscaTexto: tema.texto || (modoEscuro ? '#EFE6FF' : '#1E0A3C'),
    buscaPlaceholder: modoEscuro ? '#A77BFF' : '#1E0A3C',
    categoriaTitulo: modoEscuro ? '#A77BFF' : '#5000B7',
    chipFundo: tema.card || (modoEscuro ? '#21113F' : '#EFE6FF'),
    chipTexto: modoEscuro ? '#EFE6FF' : '#5000B7',
    chipInativoFundo: modoEscuro ? '#1B0E33' : '#F4F1F8',
    chipInativoTexto: modoEscuro ? '#8E859E' : '#6E6480',
    rodapeTexto: modoEscuro ? '#A77BFF' : '#1E0A3C',
    gavetaFundo: modoEscuro ? '#1B0B36' : '#FFFFFF',
    gavetaHandle: modoEscuro ? '#3A0F8A' : '#E2D6F8',
    cardFundo: tema.card || (modoEscuro ? '#21113F' : '#FFFFFF'),
    cardBorda: modoEscuro ? '#3A0F8A' : '#EFE6FF',
    inputFundo: modoEscuro ? '#21113F' : '#FFFFFF',
    inputBorda: modoEscuro ? '#3A0F8A' : '#D5C4F7',
    inputBordaAtiva: '#5000B7',
    chipNovaCatBorda: modoEscuro ? '#A77BFF' : '#B79CED',
    previaTexto: modoEscuro ? 'rgba(239, 230, 255, 0.7)' : 'rgba(30, 10, 60, 0.7)',
    alertaFundo: modoEscuro ? '#3D1522' : '#FDECEC',
    alertaTexto: modoEscuro ? '#F7A1A1' : '#A32D2D',
    alertaBorda: modoEscuro ? '#6E2236' : '#F5C2C2',
    botaoCancelarFundo: modoEscuro ? '#2A164F' : '#F2ECFC',
    botaoCancelarTexto: modoEscuro ? '#EFE6FF' : '#1E0A3C',
    switchTrackOff: modoEscuro ? '#3A2463' : '#D9CEF0',
  };

  const carregarTags = useCallback(async () => {
    try {
      setCarregando(true);
      const lista = await buscarTags();
      setTags(lista);

      const categoriasDoBanco = lista.map((t) => t.categoria).filter(Boolean);
      setCategorias((atuais) =>
        Array.from(new Set([...atuais, ...categoriasDoBanco])).filter(
          (c) => !categoriasExcluidas.includes(c)
        )
      );
    } catch (error) {
      Alert.alert(
        'Erro de conexão',
        error.message || 'Não foi possível buscar as tags do servidor.'
      );
    } finally {
      setCarregando(false);
    }
  }, [categoriasExcluidas]);

  useEffect(() => {
    carregarTags();
  }, [carregarTags]);

  const tagDetalhe = tags.find((t) => t.id === tagDetalheId) || null;

  const tagsFiltradas = tags.filter((tag) => {
    const bateBusca = tag.nome.toLowerCase().includes(busca.toLowerCase());
    const statusAtual = (tag.status || 'ATIVA').toUpperCase();
    const bateStatus = filtroStatus === 'TODAS' || statusAtual === filtroStatus;
    const bateCategoria =
      filtroCategoria === 'TODAS' || tag.categoria === filtroCategoria;

    return bateBusca && bateStatus && bateCategoria;
  });

  const abrirModalCategoria = () => {
    setBuscaCategoriaModal('');
    setModalCategoriaVisivel(true);
  };

  const handleExcluirCategoriaLocal = (cat) => {
    const qtdTags = tags.filter((t) => t.categoria === cat).length;

    if (qtdTags > 0) {
      Alert.alert(
        'Categoria em uso',
        `A categoria "${cat}" possui ${qtdTags} ${qtdTags === 1 ? 'tag vinculada' : 'tags vinculadas'}. Mova ou remova as tags antes de excluir a categoria.`
      );
      return;
    }

    setCategorias((atuais) => atuais.filter((c) => c !== cat));
    setCategoriasExcluidas((atuais) => Array.from(new Set([...atuais, cat])));

    if (filtroCategoria === cat) {
      setFiltroCategoria('TODAS');
    }
    if (categoriaSelecionada === cat) {
      const restantes = categorias.filter((c) => c !== cat);
      setCategoriaSelecionada(restantes[0] || '');
    }
  };

  const handleTrocarCategoriaDaTagDetalhe = async (novaCat) => {
    if (!tagDetalhe) return;
    const categoriaLimpa = novaCat.trim();
    if (!categoriaLimpa) return;

    if (!categorias.some((c) => c.toLowerCase() === categoriaLimpa.toLowerCase())) {
      setCategorias((atuais) => [...atuais, categoriaLimpa]);
      setCategoriasExcluidas((atuais) => atuais.filter((c) => c !== categoriaLimpa));
    }

    if (tagDetalhe.categoria === categoriaLimpa) {
      setModalTrocarCategoriaDetalhe(false);
      setCriandoCatDetalhe(false);
      setNovaCatDetalheTexto('');
      return;
    }

    try {
      setSalvando(true);
      const payload = {
        nome: tagDetalhe.nome,
        categoria: categoriaLimpa,
        status: tagDetalhe.status || 'ATIVA',
      };
      const atualizada = await atualizarTag(tagDetalhe.id, payload);
      setTags((atuais) =>
        atuais.map((t) =>
          t.id === tagDetalhe.id
            ? { ...t, ...atualizada, categoria: categoriaLimpa }
            : t
        )
      );
      setModalTrocarCategoriaDetalhe(false);
      setCriandoCatDetalhe(false);
      setNovaCatDetalheTexto('');
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível alterar a categoria da tag.');
    } finally {
      setSalvando(false);
    }
  };

  const abrirGavetaNovaTag = () => {
    setTagEmEdicao(null);
    setNomeTag('');
    setCategoriaSelecionada(
      filtroCategoria !== 'TODAS' ? filtroCategoria : categorias[0] || 'Hard Skill'
    );
    setCriandoCategoria(false);
    setNovaCategoriaTexto('');
    setModalGavetaVisivel(true);
  };

  const abrirGavetaEditarTag = (tag) => {
    setTagEmEdicao(tag);
    setNomeTag(tag.nome);
    setCategoriaSelecionada(tag.categoria);
    setCriandoCategoria(false);
    setNovaCategoriaTexto('');
    setModalGavetaVisivel(true);
  };

  const handleAdicionarCategoria = () => {
    const trimmed = novaCategoriaTexto.trim();
    if (!trimmed) {
      setCriandoCategoria(false);
      return;
    }
    const jaExiste = categorias.find(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (jaExiste) {
      setCategoriaSelecionada(jaExiste);
    } else {
      setCategorias([...categorias, trimmed]);
      setCategoriaSelecionada(trimmed);
      setCategoriasExcluidas((atuais) => atuais.filter((c) => c !== trimmed));
    }
    setNovaCategoriaTexto('');
    setCriandoCategoria(false);
  };

  const handleSalvarTag = async () => {
    const nomeLimpo = nomeTag.trim();
    if (!nomeLimpo) {
      Alert.alert('Campo obrigatório', 'Informe o nome da tag.');
      return;
    }
    if (!categoriaSelecionada) {
      Alert.alert('Campo obrigatório', 'Selecione ou crie uma categoria.');
      return;
    }

    const duplicada = tags.some(
      (t) =>
        t.id !== tagEmEdicao?.id &&
        t.nome.trim().toLowerCase() === nomeLimpo.toLowerCase()
    );
    if (duplicada) {
      Alert.alert('Tag já existente', `A tag "${nomeLimpo}" já está cadastrada.`);
      return;
    }

    try {
      setSalvando(true);
      const payload = {
        nome: nomeLimpo,
        categoria: categoriaSelecionada,
        ...(tagEmEdicao ? { status: tagEmEdicao.status || 'ATIVA' } : {}),
      };

      if (tagEmEdicao) {
        const atualizada = await atualizarTag(tagEmEdicao.id, payload);
        setTags((atuais) =>
          atuais.map((t) =>
            t.id === tagEmEdicao.id
              ? { ...t, ...atualizada }
              : t
          )
        );
      } else {
        const criada = await criarTag(payload);
        setTags((atuais) => [...atuais, criada]);
      }

      setModalGavetaVisivel(false);
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível salvar a tag.');
    } finally {
      setSalvando(false);
    }
  };

  const handleAlternarStatus = async (tag) => {
    const statusAtual = (tag.status || 'ATIVA').toUpperCase();
    const novoStatus = statusAtual === 'ATIVA' ? 'INATIVA' : 'ATIVA';

    try {
      setSalvando(true);
      const payload = {
        nome: tag.nome,
        categoria: tag.categoria,
        status: novoStatus,
      };
      const atualizada = await atualizarTag(tag.id, payload);
      setTags((atuais) =>
        atuais.map((t) =>
          t.id === tag.id ? { ...t, ...atualizada, status: novoStatus } : t
        )
      );
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível alterar o status da tag.');
    } finally {
      setSalvando(false);
    }
  };

  const confirmarRemocao = async () => {
    if (!tagDetalhe) return;

    try {
      setSalvando(true);
      await removerTag(tagDetalhe.id);
      setTags((atuais) => atuais.filter((t) => t.id !== tagDetalhe.id));
      setModalRemocaoVisivel(false);
      setTagDetalheId(null);
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível remover a tag.');
    } finally {
      setSalvando(false);
    }
  };

  function renderModalTrocarCategoriaDetalhe() {
    if (!tagDetalhe) return null;

    return (
      <Modal
        visible={modalTrocarCategoriaDetalhe}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!salvando) {
            setModalTrocarCategoriaDetalhe(false);
            setCriandoCatDetalhe(false);
            setNovaCatDetalheTexto('');
          }
        }}
      >
        <View style={styles.modalCentralOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              if (!salvando) {
                setModalTrocarCategoriaDetalhe(false);
                setCriandoCatDetalhe(false);
                setNovaCatDetalheTexto('');
              }
            }}
          />

          <View style={[styles.modalCategoriaCard, { backgroundColor: cores.gavetaFundo }]}>
            <View style={styles.modalCategoriaHeader}>
              <Text style={[styles.modalCategoriaTitulo, { color: cores.titulo }]}>
                Alterar categoria
              </Text>
              <TouchableOpacity
                disabled={salvando}
                onPress={() => {
                  setModalTrocarCategoriaDetalhe(false);
                  setCriandoCatDetalhe(false);
                  setNovaCatDetalheTexto('');
                }}
              >
                <Ionicons name="close" size={22} color={cores.textoSecundario} />
              </TouchableOpacity>
            </View>

            <Text
              style={[
                styles.subtituloTrocarCat,
                { color: cores.textoSecundario },
              ]}
            >
              Selecione a nova categoria para “{tagDetalhe.nome}”:
            </Text>

            <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
              {categorias.map((cat) => {
                const selecionada = tagDetalhe.categoria === cat;
                const qtdTags = tags.filter((t) => t.categoria === cat).length;

                return (
                  <TouchableOpacity
                    key={cat}
                    disabled={salvando}
                    style={[
                      styles.categoriaOptionRow,
                      {
                        backgroundColor: selecionada ? cores.chipFundo : 'transparent',
                        paddingRight: 14,
                      },
                    ]}
                    onPress={() => handleTrocarCategoriaDaTagDetalhe(cat)}
                    activeOpacity={0.75}
                  >
                    <View style={styles.categoriaOptionLeft}>
                      <Text
                        style={[
                          styles.categoriaOptionTexto,
                          {
                            color: selecionada ? cores.chipTexto : cores.titulo,
                            fontWeight: selecionada ? '700' : '500',
                          },
                        ]}
                      >
                        {cat}
                      </Text>
                      <Text
                        style={[
                          styles.categoriaOptionCount,
                          { color: cores.textoSecundario },
                        ]}
                      >
                        {qtdTags} {qtdTags === 1 ? 'tag' : 'tags'}
                      </Text>
                    </View>

                    {selecionada && (
                      <Ionicons name="checkmark-circle" size={20} color="#5000B7" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View
              style={[styles.divisorModalCategoria, { backgroundColor: cores.buscaBorda }]}
            />

            {criandoCatDetalhe ? (
              <View style={styles.novaCatModalRow}>
                <TextInput
                  style={[
                    styles.novaCatModalInput,
                    {
                      backgroundColor: cores.inputFundo,
                      borderColor: cores.inputBordaAtiva,
                      color: cores.buscaTexto,
                    },
                  ]}
                  placeholder="Nome da nova categoria..."
                  placeholderTextColor={
                    modoEscuro ? 'rgba(167, 123, 255, 0.5)' : 'rgba(30, 10, 60, 0.4)'
                  }
                  value={novaCatDetalheTexto}
                  onChangeText={setNovaCatDetalheTexto}
                  onSubmitEditing={() =>
                    handleTrocarCategoriaDaTagDetalhe(novaCatDetalheTexto)
                  }
                  autoFocus
                />
                <TouchableOpacity
                  style={styles.novaCatModalConfirmBtn}
                  disabled={salvando}
                  onPress={() => handleTrocarCategoriaDaTagDetalhe(novaCatDetalheTexto)}
                >
                  {salvando ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.botaoNovaCatModal,
                  { borderColor: cores.chipNovaCatBorda },
                ]}
                onPress={() => setCriandoCatDetalhe(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={18} color={cores.chipTexto} />
                <Text style={[styles.botaoNovaCatModalTexto, { color: cores.chipTexto }]}>
                  Nova categoria
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    );
  }

  if (tagDetalhe) {
    const statusAtivo = (tagDetalhe.status || 'ATIVA').toUpperCase() === 'ATIVA';

    return (
      <View style={[styles.container, { backgroundColor: cores.fundo }]}>
        <ScreenHeader
          titulo={tagDetalhe.nome}
          onVoltar={() => setTagDetalheId(null)}
        />

        <ScrollView style={styles.corpo} contentContainerStyle={{ paddingBottom: 32 }}>
          <View style={styles.detalheTopoInfo}>
            <TouchableOpacity
              style={[
                styles.pilulaDestaque,
                {
                  backgroundColor: cores.chipFundo,
                  borderColor: cores.buscaBorda,
                  borderWidth: 1,
                },
              ]}
              onPress={() => {
                setCriandoCatDetalhe(false);
                setNovaCatDetalheTexto('');
                setModalTrocarCategoriaDetalhe(true);
              }}
              activeOpacity={0.75}
            >
              <Text style={[styles.pilulaDestaqueTexto, { color: cores.chipTexto }]}>
                Categoria: {tagDetalhe.categoria}
              </Text>
              <Ionicons name="chevron-down" size={16} color={cores.chipTexto} />
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.infoCard,
              { backgroundColor: cores.cardFundo, borderColor: cores.cardBorda },
            ]}
          >
            <View style={styles.infoLinha}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <View style={styles.statusTituloRow}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: statusAtivo ? '#38B764' : cores.alertaTexto },
                    ]}
                  />
                  <Text style={[styles.infoLabel, { color: cores.titulo }]}>
                    {statusAtivo ? 'Ativa no catálogo' : 'Inativa no catálogo'}
                  </Text>
                </View>
                <Text style={[styles.infoSublabel, { color: cores.textoSecundario }]}>
                  {statusAtivo
                    ? 'Visível para seleção nos perfis'
                    : 'Oculta para novas seleções'}
                </Text>
              </View>

              <Switch
                value={statusAtivo}
                onValueChange={() => handleAlternarStatus(tagDetalhe)}
                disabled={salvando}
                trackColor={{ false: cores.switchTrackOff, true: '#5000B7' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </ScrollView>

        <View style={[styles.rodapeDetalhe, { flexDirection: 'row', gap: 12 }]}>
          <TouchableOpacity
            style={[
              styles.botaoRemoverTag,
              {
                flex: 1,
                borderColor: cores.inputBordaAtiva,
                backgroundColor: cores.chipFundo,
              },
            ]}
            onPress={() => abrirGavetaEditarTag(tagDetalhe)}
            activeOpacity={0.8}
          >
            <Ionicons name="pencil-outline" size={18} color={cores.chipTexto} />
            <Text style={[styles.textoBotaoRemover, { color: cores.chipTexto }]}>
              Editar tag
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.botaoRemoverTag,
              {
                flex: 1,
                borderColor: cores.alertaBorda,
                backgroundColor: modoEscuro ? 'rgba(163, 45, 45, 0.14)' : '#FFF8F8',
              },
            ]}
            onPress={() => setModalRemocaoVisivel(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={18} color={cores.alertaTexto} />
            <Text style={[styles.textoBotaoRemover, { color: cores.alertaTexto }]}>
              Remover tag
            </Text>
          </TouchableOpacity>
        </View>

        {renderModalTrocarCategoriaDetalhe()}
        {renderModalGaveta()}
        {renderModalRemocao()}
      </View>
    );
  }

  function renderModalCategoria() {
    const categoriasFiltradasModal = categorias.filter((cat) =>
      cat.toLowerCase().includes(buscaCategoriaModal.toLowerCase())
    );
    const todasSelecionada = filtroCategoria === 'TODAS';

    return (
      <Modal
        visible={modalCategoriaVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalCategoriaVisivel(false)}
      >
        <View style={styles.modalCentralOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setModalCategoriaVisivel(false)}
          />

          <View style={[styles.modalCategoriaCard, { backgroundColor: cores.gavetaFundo }]}>
            <View style={styles.modalCategoriaHeader}>
              <Text style={[styles.modalCategoriaTitulo, { color: cores.titulo }]}>
                Filtrar por categoria
              </Text>
              <TouchableOpacity onPress={() => setModalCategoriaVisivel(false)}>
                <Ionicons name="close" size={22} color={cores.textoSecundario} />
              </TouchableOpacity>
            </View>

            {categorias.length > 5 && (
              <View
                style={[
                  styles.buscaModalBox,
                  { backgroundColor: cores.buscaFundo, borderColor: cores.buscaBorda },
                ]}
              >
                <Ionicons
                  name="search-outline"
                  size={16}
                  color={cores.buscaPlaceholder}
                  style={{ marginRight: 8, opacity: 0.7 }}
                />
                <TextInput
                  style={[styles.buscaModalInput, { color: cores.buscaTexto }]}
                  placeholder="Buscar categoria..."
                  placeholderTextColor={
                    modoEscuro ? 'rgba(167, 123, 255, 0.55)' : 'rgba(30, 10, 60, 0.45)'
                  }
                  value={buscaCategoriaModal}
                  onChangeText={setBuscaCategoriaModal}
                />
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.todasCategoriasDestaque,
                {
                  backgroundColor: todasSelecionada ? '#5000B7' : cores.chipFundo,
                  borderColor: todasSelecionada ? '#5000B7' : cores.buscaBorda,
                },
              ]}
              onPress={() => {
                setFiltroCategoria('TODAS');
                setModalCategoriaVisivel(false);
              }}
              activeOpacity={0.8}
            >
              <View style={styles.todasCategoriasLeft}>
                <Ionicons
                  name="apps-outline"
                  size={18}
                  color={todasSelecionada ? '#FFFFFF' : cores.chipTexto}
                />
                <View>
                  <Text
                    style={[
                      styles.todasCategoriasTitulo,
                      { color: todasSelecionada ? '#FFFFFF' : cores.chipTexto },
                    ]}
                  >
                    Todas as categorias
                  </Text>
                  <Text
                    style={[
                      styles.todasCategoriasSub,
                      {
                        color: todasSelecionada
                          ? 'rgba(255, 255, 255, 0.8)'
                          : cores.textoSecundario,
                      },
                    ]}
                  >
                    Exibir catálogo completo ({tags.length} tags)
                  </Text>
                </View>
              </View>

              {todasSelecionada && (
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>

            <View
              style={[styles.divisorModalCategoria, { backgroundColor: cores.buscaBorda }]}
            />

            <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
              {categoriasFiltradasModal.map((cat) => {
                const selecionada = filtroCategoria === cat;
                const qtdTags = tags.filter((t) => t.categoria === cat).length;

                return (
                  <View
                    key={cat}
                    style={[
                      styles.categoriaOptionRow,
                      {
                        backgroundColor: selecionada ? cores.chipFundo : 'transparent',
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.categoriaOptionMainTouch}
                      onPress={() => {
                        setFiltroCategoria(cat);
                        setModalCategoriaVisivel(false);
                      }}
                      activeOpacity={0.75}
                    >
                      <View style={styles.categoriaOptionLeft}>
                        <Text
                          style={[
                            styles.categoriaOptionTexto,
                            {
                              color: selecionada ? cores.chipTexto : cores.titulo,
                              fontWeight: selecionada ? '700' : '500',
                            },
                          ]}
                        >
                          {cat}
                        </Text>
                        <Text
                          style={[
                            styles.categoriaOptionCount,
                            { color: cores.textoSecundario },
                          ]}
                        >
                          {qtdTags} {qtdTags === 1 ? 'tag' : 'tags'}
                        </Text>
                      </View>

                      {selecionada && (
                        <Ionicons name="checkmark-circle" size={20} color="#5000B7" />
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.botaoExcluirCategoria}
                      onPress={() => handleExcluirCategoriaLocal(cat)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={17}
                        color={qtdTags === 0 ? cores.alertaTexto : cores.textoSecundario}
                        style={qtdTags > 0 ? { opacity: 0.45 } : undefined}
                      />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }

  function renderModalGaveta() {
    return (
      <Modal
        visible={modalGavetaVisivel}
        transparent
        animationType="slide"
        onRequestClose={() => !salvando && setModalGavetaVisivel(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => !salvando && setModalGavetaVisivel(false)}
          />

          <View style={[styles.gavetaContainer, { backgroundColor: cores.gavetaFundo }]}>
            <View style={[styles.gavetaHandle, { backgroundColor: cores.gavetaHandle }]} />

            <Text style={[styles.gavetaTitulo, { color: cores.titulo }]}>
              {tagEmEdicao ? 'Editar tag' : 'Nova tag'}
            </Text>

            <Text style={[styles.labelCampo, { color: cores.categoriaTitulo }]}>NOME</Text>
            <TextInput
              style={[
                styles.inputGaveta,
                {
                  backgroundColor: cores.inputFundo,
                  borderColor: nomeTag.trim() ? cores.inputBordaAtiva : cores.inputBorda,
                  color: cores.buscaTexto,
                },
              ]}
              placeholder="Ex.: Marketing Digital"
              placeholderTextColor={
                modoEscuro ? 'rgba(167, 123, 255, 0.45)' : 'rgba(30, 10, 60, 0.35)'
              }
              value={nomeTag}
              onChangeText={setNomeTag}
            />

            <Text style={[styles.labelCampo, { color: cores.categoriaTitulo }]}>CATEGORIA</Text>
            <View style={styles.categoriasChipsWrapper}>
              {categorias.map((cat) => {
                const selecionada = categoriaSelecionada === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoriaChip,
                      {
                        backgroundColor: selecionada ? '#5000B7' : cores.chipFundo,
                      },
                    ]}
                    onPress={() => setCategoriaSelecionada(cat)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.categoriaChipTexto,
                        { color: selecionada ? '#FFFFFF' : cores.chipTexto },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {criandoCategoria ? (
                <View
                  style={[
                    styles.novaCategoriaInputBox,
                    {
                      borderColor: cores.inputBordaAtiva,
                      backgroundColor: cores.inputFundo,
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.novaCategoriaInput, { color: cores.buscaTexto }]}
                    placeholder="Nome..."
                    placeholderTextColor={
                      modoEscuro ? 'rgba(167, 123, 255, 0.5)' : 'rgba(30, 10, 60, 0.4)'
                    }
                    value={novaCategoriaTexto}
                    onChangeText={setNovaCategoriaTexto}
                    onSubmitEditing={handleAdicionarCategoria}
                    autoFocus
                  />
                  <TouchableOpacity onPress={handleAdicionarCategoria}>
                    <Ionicons name="checkmark" size={18} color="#5000B7" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.categoriaChipNova,
                    { borderColor: cores.chipNovaCatBorda },
                  ]}
                  onPress={() => setCriandoCategoria(true)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.categoriaChipNovaTexto, { color: cores.rodapeTexto }]}>
                    + Nova
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.previaContainer}>
              <Text style={[styles.previaLabel, { color: cores.previaTexto }]}>Prévia:</Text>
              <View style={[styles.previaChip, { backgroundColor: cores.chipFundo }]}>
                <Text style={[styles.previaChipTexto, { color: cores.chipTexto }]}>
                  {nomeTag.trim() || 'Marketing Digital'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.botaoSalvarTag, salvando && { opacity: 0.7 }]}
              onPress={handleSalvarTag}
              disabled={salvando}
              activeOpacity={0.85}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotaoSalvar}>
                  {tagEmEdicao ? 'Salvar alterações' : 'Salvar tag'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }

  function renderModalRemocao() {
    if (!tagDetalhe) return null;

    return (
      <Modal
        visible={modalRemocaoVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => !salvando && setModalRemocaoVisivel(false)}
      >
        <View style={styles.modalCentralOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => !salvando && setModalRemocaoVisivel(false)}
          />

          <View style={[styles.dialogRemocao, { backgroundColor: cores.gavetaFundo }]}>
            <View style={[styles.iconeAlertaCirculo, { backgroundColor: cores.alertaFundo }]}>
              <Ionicons name="warning-outline" size={26} color={cores.alertaTexto} />
            </View>

            <Text style={[styles.dialogTitulo, { color: cores.titulo }]}>
              Remover “{tagDetalhe.nome}”?
            </Text>

            <Text style={[styles.dialogSubtitulo, { color: cores.textoSecundario }]}>
              Esta tag deixará de ficar disponível no catálogo para seleção nos perfis. Caso queira apenas ocultá-la temporariamente, você pode inativá-la.
            </Text>

            <View style={styles.dialogBotoesRow}>
              <TouchableOpacity
                style={[
                  styles.dialogBotao,
                  { backgroundColor: cores.botaoCancelarFundo },
                ]}
                onPress={() => setModalRemocaoVisivel(false)}
                disabled={salvando}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.dialogBotaoTexto,
                    { color: cores.botaoCancelarTexto },
                  ]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.dialogBotao,
                  { backgroundColor: '#A32D2D' },
                  salvando && { opacity: 0.7 },
                ]}
                onPress={confirmarRemocao}
                disabled={salvando}
                activeOpacity={0.85}
              >
                {salvando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={[styles.dialogBotaoTexto, { color: '#FFFFFF' }]}>
                    Remover
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  const temFiltroCategoria = filtroCategoria !== 'TODAS';

  return (
    <View style={[styles.container, { backgroundColor: cores.fundo }]}>
      <ScreenHeader
        titulo="Tags"
        onVoltar={() => navigation?.goBack()}
      />

      <View style={styles.corpo}>
        <View
          style={[
            styles.buscaContainer,
            { backgroundColor: cores.buscaFundo, borderColor: cores.buscaBorda },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={cores.buscaPlaceholder}
            style={[styles.iconeBusca, !modoEscuro && { opacity: 0.5 }]}
          />
          <TextInput
            style={[styles.inputBusca, { color: cores.buscaTexto }]}
            placeholder="Buscar tag"
            placeholderTextColor={
              modoEscuro ? 'rgba(167, 123, 255, 0.6)' : 'rgba(30, 10, 60, 0.45)'
            }
            value={busca}
            onChangeText={setBusca}
          />
          {busca.length > 0 && (
            <TouchableOpacity onPress={() => setBusca('')}>
              <Ionicons name="close-circle" size={18} color={cores.buscaPlaceholder} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filtrosBarraRow}>
          <View style={styles.filtrosStatusGroup}>
            {[
              { id: 'TODAS', label: 'Todas' },
              { id: 'ATIVA', label: 'Ativas' },
              { id: 'INATIVA', label: 'Inativas' },
            ].map((item) => {
              const ativo = filtroStatus === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.filtroPill,
                    {
                      backgroundColor: ativo ? '#5000B7' : cores.chipFundo,
                    },
                  ]}
                  onPress={() => setFiltroStatus(item.id)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filtroPillTexto,
                      { color: ativo ? '#FFFFFF' : cores.chipTexto },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            style={[
              styles.dropdownCategoriaBtn,
              {
                backgroundColor: temFiltroCategoria ? '#5000B7' : cores.buscaFundo,
                borderColor: temFiltroCategoria ? '#5000B7' : cores.buscaBorda,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.dropdownCategoriaTouch}
              onPress={abrirModalCategoria}
              activeOpacity={0.8}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.dropdownCategoriaTexto,
                  {
                    color: temFiltroCategoria ? '#FFFFFF' : cores.chipTexto,
                  },
                ]}
              >
                {temFiltroCategoria ? filtroCategoria : 'Categoria'}
              </Text>
              {!temFiltroCategoria && (
                <Ionicons name="chevron-down" size={14} color={cores.chipTexto} />
              )}
            </TouchableOpacity>

            {temFiltroCategoria && (
              <TouchableOpacity
                onPress={() => setFiltroCategoria('TODAS')}
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 6 }}
              >
                <Ionicons name="close-circle" size={15} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {carregando ? (
          <View style={styles.carregandoBox}>
            <ActivityIndicator size="large" color={palette.primaria || '#5000B7'} />
            <Text style={[styles.carregandoTexto, { color: cores.textoSecundario }]}>
              Carregando tags...
            </Text>
          </View>
        ) : (
          <ScrollView style={styles.conteudo} contentContainerStyle={{ paddingBottom: 100 }}>
            {categorias.map((categoria) => {
              const tagsDaCategoria = tagsFiltradas.filter((t) => t.categoria === categoria);

              if (tagsDaCategoria.length === 0) return null;

              return (
                <View key={categoria} style={styles.secaoCategoria}>
                  <Text style={[styles.categoriaTitulo, { color: cores.categoriaTitulo }]}>
                    {categoria.toUpperCase()}
                  </Text>

                  <View style={styles.chipsWrapper}>
                    {tagsDaCategoria.map((tag) => {
                      const inativa = (tag.status || 'ATIVA').toUpperCase() === 'INATIVA';

                      return (
                        <TouchableOpacity
                          key={tag.id}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: inativa ? cores.chipInativoFundo : cores.chipFundo,
                              opacity: inativa ? 0.72 : 1,
                            },
                          ]}
                          onPress={() => setTagDetalheId(tag.id)}
                          onLongPress={() => abrirGavetaEditarTag(tag)}
                          delayLongPress={350}
                          activeOpacity={0.75}
                        >
                          <Text
                            style={[
                              styles.chipTexto,
                              { color: inativa ? cores.chipInativoTexto : cores.chipTexto },
                            ]}
                          >
                            {tag.nome}
                          </Text>
                          {inativa && (
                            <Text
                              style={[
                                styles.tagInativaLabel,
                                { color: cores.chipInativoTexto },
                              ]}
                            >
                              (inativa)
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            {tagsFiltradas.length === 0 && (
              <View style={styles.vazioBox}>
                <Text style={[styles.vazioTexto, { color: cores.textoSecundario }]}>
                  Nenhuma tag encontrada para os filtros selecionados.
                </Text>
              </View>
            )}

            <View style={styles.rodape}>
              <Text
                style={[
                  styles.textoRodape,
                  { color: cores.rodapeTexto, opacity: 0.6 },
                ]}
              >
                Toque para ver detalhes ou segure para editar
              </Text>
            </View>
          </ScrollView>
        )}
      </View>

      <Pressable
        onPress={abrirGavetaNovaTag}
        accessibilityRole="button"
        accessibilityLabel="Nova tag"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.fabTexto}>Nova</Text>
      </Pressable>

      {renderModalCategoria()}
      {renderModalGaveta()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  corpo: {
    flex: 1,
    paddingTop: 14,
    paddingHorizontal: 20,
  },
  carregandoBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  carregandoTexto: {
    fontSize: 14,
  },
  buscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 42,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  iconeBusca: {
    marginRight: 10,
  },
  inputBusca: {
    flex: 1,
    fontSize: 15,
  },
  filtrosBarraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 18,
  },
  filtrosStatusGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  filtroPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  filtroPillTexto: {
    fontSize: 12,
    fontWeight: '600',
  },
  dropdownCategoriaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1.2,
    maxWidth: 145,
  },
  dropdownCategoriaTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  dropdownCategoriaTexto: {
    fontSize: 12,
    fontWeight: '600',
    flexShrink: 1,
  },
  conteudo: {
    flex: 1,
  },
  secaoCategoria: {
    marginBottom: 24,
  },
  categoriaTitulo: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 12,
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    gap: 6,
  },
  chipTexto: {
    fontSize: 14,
    fontWeight: '500',
  },
  tagInativaLabel: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  vazioBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  vazioTexto: {
    fontSize: 14,
    textAlign: 'center',
  },
  rodape: {
    marginTop: 8,
    alignItems: 'center',
  },
  textoRodape: {
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: palette.primaria || '#5000B7',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  fabTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  detalheTopoInfo: {
    alignItems: 'flex-start',
    marginBottom: 22,
  },
  pilulaDestaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  pilulaDestaqueTexto: {
    fontSize: 14,
    fontWeight: '600',
  },
  subtituloTrocarCat: {
    fontSize: 13,
    marginBottom: 14,
  },
  botaoNovaCatModal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1.2,
    borderStyle: 'dashed',
  },
  botaoNovaCatModalTexto: {
    fontSize: 14,
    fontWeight: '600',
  },
  novaCatModalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  novaCatModalInput: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  novaCatModalConfirmBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#5000B7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 16,
  },
  infoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusTituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  infoSublabel: {
    fontSize: 12,
    marginTop: 4,
  },
  rodapeDetalhe: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'android' ? 24 : 20,
  },
  botaoRemoverTag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  textoBotaoRemover: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalCategoriaCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 20,
  },
  modalCategoriaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalCategoriaTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  buscaModalBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.2,
    paddingHorizontal: 12,
    height: 38,
    marginBottom: 12,
  },
  buscaModalInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  todasCategoriasDestaque: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.2,
  },
  todasCategoriasLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  todasCategoriasTitulo: {
    fontSize: 14,
    fontWeight: '700',
  },
  todasCategoriasSub: {
    fontSize: 11,
    marginTop: 1,
  },
  divisorModalCategoria: {
    height: 1,
    marginVertical: 12,
  },
  categoriaOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 14,
    marginBottom: 4,
  },
  categoriaOptionMainTouch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 10,
  },
  categoriaOptionLeft: {
    gap: 2,
  },
  categoriaOptionTexto: {
    fontSize: 15,
  },
  categoriaOptionCount: {
    fontSize: 12,
  },
  botaoExcluirCategoria: {
    padding: 6,
    borderRadius: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10, 4, 22, 0.65)',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  gavetaContainer: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'android' ? 40 : 34,
  },
  gavetaHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  gavetaTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  labelCampo: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  inputGaveta: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: 18,
  },
  categoriasChipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  categoriaChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  categoriaChipTexto: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoriaChipNova: {
    paddingVertical: 7,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  categoriaChipNovaTexto: {
    fontSize: 14,
    fontWeight: '500',
  },
  novaCategoriaInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 36,
    gap: 6,
  },
  novaCategoriaInput: {
    fontSize: 14,
    minWidth: 80,
    paddingVertical: 0,
  },
  previaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
    marginBottom: 22,
  },
  previaLabel: {
    fontSize: 14,
  },
  previaChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  previaChipTexto: {
    fontSize: 13,
    fontWeight: '600',
  },
  botaoSalvarTag: {
    backgroundColor: '#5000B7',
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoSalvar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalCentralOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(10, 4, 22, 0.7)',
  },
  dialogRemocao: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  iconeAlertaCirculo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  dialogTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  dialogSubtitulo: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 22,
  },
  dialogBotoesRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  dialogBotao: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogBotaoTexto: {
    fontSize: 15,
    fontWeight: '600',
  },
});