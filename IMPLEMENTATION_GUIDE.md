# Guia de Implementação - Integração Supabase

Este guia descreve o que foi implementado e os próximos passos para completar a integração com Supabase.

## ✅ O que já foi implementado

### 1. Infraestrutura Supabase
- ✅ Banco de dados PostgreSQL configurado
- ✅ Tabelas criadas com relacionamentos corretos
- ✅ Row Level Security (RLS) ativado em todas as tabelas
- ✅ Políticas de segurança configuradas
- ✅ Storage buckets criados (`photos` e `payments`)
- ✅ Índices para performance

### 2. Serviços Criados

#### `lib/supabase.ts`
- Cliente Supabase configurado
- Tipos TypeScript do banco de dados

#### `services/authService.ts`
- `signUp()` - Criar nova conta
- `signIn()` - Fazer login
- `signOut()` - Fazer logout
- `getCurrentUser()` - Obter usuário atual
- `getUserProfile()` - Obter perfil do usuário
- `updateProfile()` - Atualizar perfil
- `onAuthStateChange()` - Ouvir mudanças de autenticação

#### `services/albumService.ts`
- `getAlbums()` - Listar todos os álbuns
- `getAlbum()` - Obter álbum específico
- `createAlbum()` - Criar novo álbum
- `deleteAlbum()` - Excluir álbum
- `uploadPhoto()` - Upload de foto para Storage
- `addPhotoToAlbum()` - Adicionar foto ao álbum
- `getProducerAlbums()` - Álbuns de um produtor específico

#### `services/orderService.ts`
- `createOrder()` - Criar pedido
- `getUserOrders()` - Pedidos do usuário
- `markOrderPaid()` - Marcar pedido como pago
- `getPurchasedPhotos()` - Fotos compradas pelo usuário
- `uploadPaymentProof()` - Upload de comprovante de pagamento
- `getProducerStats()` - Estatísticas de vendas do produtor

### 3. Componentes UI

#### `components/AuthModal.tsx`
- Modal completo de autenticação
- Suporte para login e registro
- Seleção de tipo de conta (Cliente/Produtor)
- Validação de formulário
- Tratamento de erros

#### `components/PhotoUpload.tsx`
- Upload de fotos com preview
- Validação de tipo e tamanho
- Interface drag-and-drop ready
- Definição de preço por foto

### 4. Páginas Institucionais
- ✅ `pages/PrivacyPage.tsx` - Política de Privacidade
- ✅ `pages/TermsPage.tsx` - Termos de Uso
- ✅ `pages/ContactPage.tsx` - Formulário de contato

### 5. Melhorias de UX
- ✅ Logo clicável que retorna à home
- ✅ Links do rodapé funcionais
- ✅ Navegação melhorada
- ✅ Transições suaves

## 🚧 Próximos Passos - Implementação

### Etapa 1: Atualizar App.tsx Principal

Substituir o sistema de autenticação mock pelo Supabase:

```typescript
// No App.tsx, substituir o estado local por:
export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sessão atual
    authService.getCurrentUser().then(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userProfile = await authService.getUserProfile(currentUser.id);
        setProfile(userProfile);
      }
      setLoading(false);
    });

    // Ouvir mudanças de autenticação
    const { data: { subscription } } = authService.onAuthStateChange(
      async (authUser) => {
        setUser(authUser);
        if (authUser) {
          const userProfile = await authService.getUserProfile(authUser.id);
          setProfile(userProfile);
        } else {
          setProfile(null);
        }
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  const logout = async () => {
    await authService.signOut();
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user) {
      const userProfile = await authService.getUserProfile(user.id);
      setProfile(userProfile);
    }
  };

  // ...resto do código
}
```

### Etapa 2: Atualizar ClientGallery

```typescript
const ClientGallery = () => {
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadAlbums();
  }, []);

  const loadAlbums = async () => {
    try {
      const data = await albumService.getAlbums();
      const formatted = data.map(album => ({
        id: album.id,
        title: album.title,
        description: album.description,
        eventDate: album.event_date,
        producerName: album.producer?.name || 'Produtor',
        coverPhotoUrl: album.cover_photo_url,
        tags: album.tags || [],
        photos: album.photos || []
      }));
      setAlbums(formatted);
    } catch (error) {
      console.error('Erro ao carregar álbuns:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-10">Carregando...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Galeria de Eventos</h1>
      {/* resto do código... */}
    </div>
  );
};
```

### Etapa 3: Atualizar ProducerAlbums com Upload Real

```typescript
const ProducerAlbums = () => {
  const { profile } = React.useContext(AuthContext);
  const [myAlbums, setMyAlbums] = useState<any[]>([]);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [defaultPrice, setDefaultPrice] = useState(10);

  const loadAlbums = async () => {
    if (!profile) return;
    try {
      const data = await albumService.getProducerAlbums(profile.id);
      setMyAlbums(data);
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const handlePhotoUpload = async (file: File) => {
    if (!selectedAlbumId) return;

    try {
      // 1. Upload para Storage
      const { storage_path, public_url } = await albumService.uploadPhoto(
        file,
        selectedAlbumId
      );

      // 2. Adicionar ao álbum no banco
      await albumService.addPhotoToAlbum(selectedAlbumId, {
        url: public_url,
        storage_path,
        title: file.name,
        price: defaultPrice
      });

      alert('Foto adicionada com sucesso!');
      setIsPhotoModalOpen(false);
      await loadAlbums();
    } catch (error: any) {
      throw new Error('Falha ao fazer upload: ' + error.message);
    }
  };

  // No JSX:
  <Modal isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} title="Adicionar Foto">
    <PhotoUpload
      onUpload={handlePhotoUpload}
      onCancel={() => setIsPhotoModalOpen(false)}
      defaultPrice={defaultPrice}
    />
  </Modal>
};
```

### Etapa 4: Atualizar Cart e Sistema de Pagamentos

```typescript
const Cart = () => {
  const { items, removeFromCart, clearCart } = React.useContext(CartContext);
  const { profile } = React.useContext(AuthContext);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const total = items.reduce((acc, item) => acc + item.price, 0);

  const handleCheckout = async () => {
    if (!profile) return;

    try {
      const order = await orderService.createOrder(profile.id, items, total);
      setOrderId(order.id);
      setIsCheckingOut(true);
      clearCart();
    } catch (error: any) {
      alert('Erro ao criar pedido: ' + error.message);
    }
  };

  // Resto do código...
};
```

### Etapa 5: Atualizar Downloads

```typescript
const Downloads = () => {
  const { profile } = React.useContext(AuthContext);
  const [purchasedPhotos, setPurchasedPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPurchases();
  }, [profile]);

  const loadPurchases = async () => {
    if (!profile) return;

    try {
      const data = await orderService.getPurchasedPhotos(profile.id);
      setPurchasedPhotos(data);
    } catch (error) {
      console.error('Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  // Resto do código...
};
```

### Etapa 6: Atualizar ProducerDashboard

```typescript
const ProducerDashboard = () => {
  const { profile } = React.useContext(AuthContext);
  const [stats, setStats] = useState({ sales: 0, revenue: 0, pending: 0 });

  useEffect(() => {
    loadStats();
  }, [profile]);

  const loadStats = async () => {
    if (!profile) return;

    try {
      const data = await orderService.getProducerStats(profile.id);
      setStats(data);
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  // Resto do código...
};
```

## 📋 Checklist de Implementação

- [ ] Atualizar App.tsx para usar autenticação Supabase
- [ ] Substituir AuthPage por versão com AuthModal
- [ ] Atualizar ClientGallery para carregar do Supabase
- [ ] Atualizar AlbumDetail para carregar do Supabase
- [ ] Atualizar Cart para criar pedidos no Supabase
- [ ] Atualizar Downloads para buscar do Supabase
- [ ] Atualizar ProducerDashboard para estatísticas reais
- [ ] Atualizar ProducerAlbums com upload real de fotos
- [ ] Implementar AdminDashboard com dados do Supabase
- [ ] Testar todos os fluxos
- [ ] Implementar tratamento de erros apropriado
- [ ] Adicionar loading states em todas as operações async

## 🔒 Segurança

Todas as políticas RLS estão configuradas. Certifique-se de:
- Nunca expor a service_role key no frontend
- Usar apenas a anon key no cliente
- Validar dados no backend quando possível
- Implementar rate limiting se necessário

## 📊 Monitoramento

Após implementação, monitorar:
- Logs de erro do Supabase
- Performance das queries
- Uso de storage
- Autenticações bem-sucedidas/falhas

## 🚀 Deploy

Quando estiver pronto:
1. Build de produção: `npm run build`
2. Configurar variáveis de ambiente no hosting
3. Deploy da pasta `dist`
4. Testar em produção

## 📞 Suporte

Para questões sobre Supabase:
- Documentação: https://supabase.com/docs
- Dashboard: https://app.supabase.com
