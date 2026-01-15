import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Camera, ShoppingCart, User as UserIcon, LogOut, Upload, Trash2, DollarSign, Download, Menu, X, CheckCircle, Shield, Users, Briefcase, Settings, CreditCard, Phone, FileText, Mail, Search } from 'lucide-react';
import { User, UserRole, Album, CartItem, Order, Photo } from './types';
import { APP_NAME, MESSAGES, PIX_KEY, ADMIN_PASSWORD, PLATFORM_FEE_PERCENT } from './constants';
import { db } from './services/mockDb';
import { Button } from './components/Button';
import { Modal } from './components/Modal';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { ContactPage } from './pages/ContactPage';
import { generatePixPayload, generatePixQRCodeUrl } from './lib/pixGenerator';

// --- Contexts ---
const AuthContext = React.createContext<{
  user: User | null;
  login: (email: string, role: UserRole, password?: string) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}>({ user: null, login: () => { }, logout: () => { }, updateProfile: () => { } });

const CartContext = React.createContext<{
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (photoId: string) => void;
  clearCart: () => void;
}>({ items: [], addToCart: () => { }, removeFromCart: () => { }, clearCart: () => { } });

// --- Components ---

// Settings Modal
const UserSettingsModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { user, updateProfile } = React.useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cpf: '',
    phone: '',
    pixKey: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        cpf: user.cpf || '',
        phone: user.phone || '',
        pixKey: user.pixKey || ''
      });
    }
  }, [user, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: formData.name,
      cpf: formData.cpf,
      phone: formData.phone,
      pixKey: formData.pixKey
    });
    alert("Dados atualizados com sucesso!");
    onClose();
  };

  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Meus Dados">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex justify-center mb-6">
          <div className="h-20 w-20 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
            <UserIcon className="h-10 w-10" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 flex items-center"><UserIcon className="w-4 h-4 mr-1" /> Nome Completo</label>
          <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 flex items-center"><Mail className="w-4 h-4 mr-1" /> Email (Não editável)</label>
          <input disabled type="email" className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-500 sm:text-sm"
            value={formData.email}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 flex items-center"><FileText className="w-4 h-4 mr-1" /> CPF</label>
            <input type="text" placeholder="000.000.000-00" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={formData.cpf} onChange={e => setFormData({ ...formData, cpf: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 flex items-center"><Phone className="w-4 h-4 mr-1" /> Celular / WhatsApp</label>
            <input type="text" placeholder="(00) 00000-0000" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 flex items-center"><CreditCard className="w-4 h-4 mr-1" /> Chave Pix (Para Recebimentos)</label>
          <input type="text" placeholder="CPF, Email ou Aleatória" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            value={formData.pixKey} onChange={e => setFormData({ ...formData, pixKey: e.target.value })}
          />
          <p className="text-xs text-gray-500 mt-1">Essencial para Produtores receberem seus pagamentos.</p>
        </div>

        <div className="pt-4">
          <Button fullWidth type="submit">Salvar Alterações</Button>
        </div>
      </form>
    </Modal>
  );
};

const Navbar = () => {
  const { user, logout } = React.useContext(AuthContext);
  const { items } = React.useContext(CartContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <Link to="/" className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
              <Camera className="h-8 w-8 text-blue-600 mr-2" />
              <span className="font-bold text-xl tracking-tight text-gray-900">{APP_NAME}</span>
            </Link>

            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <>
                  {user.role === UserRole.CLIENT && (
                    <>
                      <button
                        onClick={() => navigate('/client/gallery')}
                        className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                      >
                        Galeria
                      </button>
                      <button
                        onClick={() => navigate('/client/downloads')}
                        className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                      >
                        Meus Downloads
                      </button>
                    </>
                  )}
                  {user.role === UserRole.PRODUCER && (
                    <>
                      <button
                        onClick={() => navigate('/producer/dashboard')}
                        className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                      >
                        Dashboard
                      </button>
                      <button
                        onClick={() => navigate('/producer/albums')}
                        className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                      >
                        Meus Álbuns
                      </button>
                    </>
                  )}
                  {user.role === UserRole.ADMIN && (
                    <button
                      onClick={() => navigate('/admin/dashboard')}
                      className="text-red-600 hover:text-red-800 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                    >
                      <Shield className="w-4 h-4 mr-1" /> Área Admin
                    </button>
                  )}

                  {user.role === UserRole.CLIENT && (
                    <button
                      onClick={() => navigate('/client/cart')}
                      className="relative p-2 text-gray-600 hover:text-blue-600"
                    >
                      <ShoppingCart className="h-6 w-6" />
                      {items.length > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                          {items.length}
                        </span>
                      )}
                    </button>
                  )}

                  <div className="relative ml-4 border-l pl-4 border-gray-200">
                    <button onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)} className="flex items-center focus:outline-none">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
                        <UserIcon className="h-5 w-5" />
                      </div>
                      <span className="ml-2 text-sm font-medium text-gray-700">{user.name}</span>
                    </button>

                    {isUserDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                        <div className="px-4 py-2 border-b">
                          <p className="text-sm font-bold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        <a
                          href="#"
                          onClick={(e) => { e.preventDefault(); setIsSettingsOpen(true); setIsUserDropdownOpen(false); }}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                        >
                          <Settings className="w-4 h-4 mr-2" /> Meus Dados
                        </a>
                        <a
                          href="#"
                          onClick={(e) => { e.preventDefault(); logout(); setIsUserDropdownOpen(false); }}
                          className="block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                        >
                          <LogOut className="w-4 h-4 mr-2" /> Sair
                        </a>
                      </div>
                    )}

                    {/* Backdrop for dropdown */}
                    {isUserDropdownOpen && (
                      <div className="fixed inset-0 z-40" onClick={() => setIsUserDropdownOpen(false)}></div>
                    )}
                  </div>
                </>
              ) : null}
            </div>

            <div className="flex md:hidden items-center">
              <button onClick={toggleMenu} className="text-gray-600 hover:text-gray-900 focus:outline-none">
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {user ? (
                <>
                  <div className="px-3 py-2 text-gray-500 text-sm">Olá, {user.name}</div>
                  {user.role === UserRole.CLIENT && (
                    <>
                      <a onClick={() => { navigate('/client/gallery'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50">Galeria</a>
                      <a onClick={() => { navigate('/client/cart'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50">Carrinho ({items.length})</a>
                      <a onClick={() => { navigate('/client/downloads'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50">Meus Downloads</a>
                    </>
                  )}
                  {user.role === UserRole.PRODUCER && (
                    <>
                      <a onClick={() => { navigate('/producer/dashboard'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50">Dashboard</a>
                      <a onClick={() => { navigate('/producer/albums'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50">Gerenciar Álbuns</a>
                    </>
                  )}
                  {user.role === UserRole.ADMIN && (
                    <a onClick={() => { navigate('/admin/dashboard'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50">Admin</a>
                  )}
                  <a onClick={() => { setIsSettingsOpen(true); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 flex items-center">
                    <Settings className="w-4 h-4 mr-2" /> Meus Dados
                  </a>
                  <a onClick={() => { logout(); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50">Sair</a>
                </>
              ) : (
                <>
                  <a onClick={() => { navigate('/login'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50">Entrar</a>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
      <UserSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
};

// --- Pages ---

// 1. Auth Page (Quick Access)
const AuthPage = () => {
  const { login, user } = React.useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect if already logged in (or just logged in)
  useEffect(() => {
    if (user) {
      if (user.role === UserRole.CLIENT) {
        navigate('/client/gallery');
      } else if (user.role === UserRole.PRODUCER) {
        navigate('/producer/dashboard');
      } else if (user.role === UserRole.ADMIN) {
        navigate('/admin/dashboard');
      }
    }
  }, [user, navigate]);

  const handleQuickLogin = (role: UserRole) => {
    try {
      if (role === UserRole.CLIENT) {
        // Ensure mockDb has this user
        login('cliente@demo.com', UserRole.CLIENT);
      } else if (role === UserRole.PRODUCER) {
        login('produtor@demo.com', UserRole.PRODUCER);
      } else if (role === UserRole.ADMIN) {
        const pwd = prompt("Digite a senha de administrador:");
        if (pwd && pwd.trim()) {
          login('admin@lg2.com', UserRole.ADMIN, pwd.trim());
        }
      }
    } catch (e: any) {
      alert("Erro ao entrar: " + e.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-4xl font-extrabold text-gray-900">
            Acesso ao Sistema
          </h2>
          <p className="mt-2 text-center text-gray-600">
            Selecione seu perfil para continuar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 max-w-2xl mx-auto">

          {/* Card Cliente */}
          <div
            onClick={() => handleQuickLogin(UserRole.CLIENT)}
            className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer border-t-4 border-blue-500 hover:-translate-y-1 group"
          >
            <div className="flex justify-center mb-4">
              <div className="bg-blue-100 p-4 rounded-full group-hover:bg-blue-200 transition-colors">
                <Users className="w-10 h-10 text-blue-600" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-center text-gray-900 mb-2">Sou Cliente</h3>
            <p className="text-gray-500 text-center text-sm">
              Acesse a galeria e suas compras.
            </p>
            <Button fullWidth className="mt-6">Entrar como Cliente</Button>
          </div>

          {/* Card Produtor */}
          <div
            onClick={() => handleQuickLogin(UserRole.PRODUCER)}
            className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer border-t-4 border-green-500 hover:-translate-y-1 group"
          >
            <div className="flex justify-center mb-4">
              <div className="bg-green-100 p-4 rounded-full group-hover:bg-green-200 transition-colors">
                <Camera className="w-10 h-10 text-green-600" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-center text-gray-900 mb-2">Sou Produtor</h3>
            <p className="text-gray-500 text-center text-sm">
              Gerencie seus álbuns e vendas.
            </p>
            <Button fullWidth className="mt-6 !bg-green-600 hover:!bg-green-700 focus:!ring-green-500">Entrar como Produtor</Button>
          </div>

        </div>

        <div className="flex justify-center mt-8 pt-4 border-t border-gray-200 w-full max-w-md mx-auto">
          <button
            onClick={() => handleQuickLogin(UserRole.ADMIN)}
            className="flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
          >
            <Shield className="w-4 h-4 mr-2" />
            Acesso Administrativo
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. Client Pages
const ClientGallery = () => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setAlbums(db.getAlbums());
  }, []);

  const filteredAlbums = useMemo(() => {
    if (!searchTerm) return albums;
    const lowerTerm = searchTerm.toLowerCase();
    return albums.filter(album =>
      album.title.toLowerCase().includes(lowerTerm) ||
      album.producerName.toLowerCase().includes(lowerTerm) ||
      album.tags.some(tag => tag.toLowerCase().includes(lowerTerm))
    );
  }, [albums, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Galeria de Eventos</h1>

        {/* Search Bar */}
        <div className="relative max-w-xl">
          <input
            type="text"
            placeholder="Buscar por evento, produtor ou tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
          />
          <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {searchTerm && (
          <p className="mt-2 text-sm text-gray-600">
            Encontrado(s) {filteredAlbums.length} álbum(ns)
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAlbums.map(album => (
          <div key={album.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer" onClick={() => navigate(`/client/album/${album.id}`)}>
            <div className="h-48 w-full bg-gray-200 relative">
              <img
                src={album.coverPhotoUrl || `https://picsum.photos/seed/${album.id}/400/300`}
                alt={album.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                {new Date(album.eventDate).toLocaleDateString()}
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-lg font-bold text-gray-900">{album.title}</h3>
              <p className="text-sm text-gray-600 mb-2">por {album.producerName}</p>
              <div className="flex flex-wrap gap-2">
                {album.tags.map(tag => (
                  <span key={tag} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">#{tag}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
        {filteredAlbums.length === 0 && (
          <div className="col-span-1 sm:col-span-2 lg:col-span-3 text-center py-12">
            <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-lg">Nenhum álbum encontrado.</p>
            {searchTerm && <button onClick={() => setSearchTerm('')} className="text-blue-500 hover:text-blue-700 mt-2 text-sm font-medium">Limpar busca</button>}
          </div>
        )}
      </div>
    </div>
  );
};

const AlbumDetail = () => {
  const { id } = useParams();
  const [album, setAlbum] = useState<Album | null>(null);
  const { addToCart } = React.useContext(CartContext);
  const navigate = useNavigate();

  useEffect(() => {
    const all = db.getAlbums();
    const found = all.find(a => a.id === id);
    if (found) setAlbum(found);
    else navigate('/client/gallery');
  }, [id, navigate]);

  if (!album) return <div>Carregando...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate('/client/gallery')} className="mb-4 text-blue-600 hover:underline">&larr; Voltar para galeria</button>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{album.title}</h1>
        <p className="text-gray-600 mt-2">{album.description}</p>
        <p className="text-xs text-red-500 mt-2 flex items-center"><Shield className="w-3 h-3 mr-1" /> {MESSAGES.autoDeleteWarning}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {album.photos.map(photo => (
          <div key={photo.id} className="relative group bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
            {/* Censored Watermark Simulation */}
            <div className="relative">
              <img src={photo.url} className="w-full h-48 object-cover filter blur-[2px]" alt="Preview" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="transform -rotate-12 border-4 border-white border-opacity-30 text-white text-opacity-50 text-2xl font-black uppercase p-2 select-none">
                  LG2 PREVIEW
                </div>
              </div>
            </div>
            <div className="p-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">R$ {photo.price.toFixed(2)}</span>
                <Button
                  onClick={() => addToCart({
                    photoId: photo.id,
                    albumId: album.id,
                    title: photo.title || `Foto de ${album.title}`,
                    price: photo.price,
                    url: photo.url
                  })}
                  className="!py-1 !px-2 !text-xs"
                >
                  + Carrinho
                </Button>
              </div>
            </div>
          </div>
        ))}
        {album.photos.length === 0 && <p className="text-gray-500 col-span-full">Este produtor ainda não adicionou fotos.</p>}
      </div>
    </div>
  );
};

const Cart = () => {
  const { items, removeFromCart, clearCart } = React.useContext(CartContext);
  const { user } = React.useContext(AuthContext);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [checkoutTotal, setCheckoutTotal] = useState(0); // Novo: salvar total do checkout
  const total = items.reduce((acc, item) => acc + item.price, 0);
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) return;
    setCheckoutTotal(total); // Salvar total antes de limpar carrinho
    const order = db.createOrder(user.id, items, total);
    setOrderId(order.id);
    setIsCheckingOut(true);
    clearCart();
  };

  if (isCheckingOut && orderId) {
    // Gerar payload PIX com valor embutido
    const pixPayload = generatePixPayload({
      pixKey: PIX_KEY,
      merchantName: 'LG2 Producoes',
      merchantCity: 'Chapeco',
      amount: checkoutTotal,
      txid: orderId.substring(0, 25),
      description: 'Fotos LG2'
    });

    // Gerar URL do QR Code
    const qrCodeUrl = generatePixQRCodeUrl(pixPayload, 200);

    // Função para copiar código PIX
    const copyPixCode = () => {
      navigator.clipboard.writeText(pixPayload);
      alert('✅ Código PIX copiado! Cole no seu app de pagamento.');
    };

    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Pedido #{orderId.substring(0, 6)} Gerado!</h2>
          <p className="text-gray-600 mb-6">{MESSAGES.previewWarning}</p>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-lg mb-6 border-2 border-blue-200">
            <p className="font-bold text-2xl text-gray-900 mb-4">💰 Total: R$ {checkoutTotal.toFixed(2)}</p>

            <div className="bg-white p-4 rounded-lg mb-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-3 font-medium">Escaneie o QR Code PIX:</p>
              <div className="flex justify-center mb-3">
                <img
                  src={qrCodeUrl}
                  alt="QR Code Pix"
                  className="border-4 border-white shadow-lg rounded-lg"
                  style={{ width: '200px', height: '200px' }}
                />
              </div>
              <p className="text-xs text-green-600 font-semibold">✓ Valor já incluído no QR Code</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-3">
              <p className="text-xs text-gray-600 mb-2 font-medium">Ou copie o código PIX:</p>
              <div className="bg-white border-2 border-gray-300 rounded-lg p-3 mb-3 max-h-24 overflow-auto">
                <code className="text-xs font-mono text-gray-800 break-all">{pixPayload}</code>
              </div>
              <Button
                onClick={copyPixCode}
                variant="secondary"
                fullWidth
                className="!bg-blue-600 !text-white hover:!bg-blue-700"
              >
                📋 Copiar Código PIX
              </Button>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-gray-700">
              <p className="font-semibold mb-1">📱 Como pagar:</p>
              <ol className="text-left list-decimal list-inside space-y-1">
                <li>Abra seu app de banco</li>
                <li>Escolha "Pagar com PIX"</li>
                <li>Escaneie o QR Code ou cole o código</li>
                <li>Confirme o pagamento de R$ {checkoutTotal.toFixed(2)}</li>
              </ol>
            </div>
          </div>

          <Button onClick={() => {
            // Simulate payment confirmation
            db.markOrderPaid(orderId);
            alert("✅ Simulação: Pagamento confirmado! As fotos foram enviadas para seu email.");
            navigate('/client/downloads');
          }} fullWidth className="!bg-green-600 hover:!bg-green-700">
            ✓ Confirmar Pagamento (Simular)
          </Button>
          <p className="mt-4 text-xs text-gray-500">💡 Após o pagamento, a confirmação pode levar alguns minutos.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Carrinho de Compras</h1>
      {items.length === 0 ? (
        <div className="text-center py-10 bg-white rounded shadow">
          <p className="text-gray-500">Seu carrinho está vazio.</p>
          <button onClick={() => navigate('/client/gallery')} className="mt-4 text-blue-600 hover:underline">Ir para a galeria</button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <ul className="divide-y divide-gray-200">
            {items.map((item, idx) => (
              <li key={idx} className="p-4 flex items-center">
                <div className="h-16 w-16 bg-gray-100 rounded overflow-hidden relative mr-4">
                  <img src={item.url} className="h-full w-full object-cover filter blur-[1px]" alt="" />
                  <div className="absolute inset-0 flex items-center justify-center text-[8px] text-white font-bold bg-black bg-opacity-30">PREVIEW</div>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{item.title}</h4>
                  <p className="text-sm text-gray-500 text-xs">{MESSAGES.previewWarning}</p>
                </div>
                <div className="mr-6 font-bold">R$ {item.price.toFixed(2)}</div>
                <button onClick={() => removeFromCart(item.photoId)} className="text-red-500 hover:text-red-700">
                  <Trash2 className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>
          <div className="bg-gray-50 p-6 flex justify-between items-center">
            <div>
              <p className="text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">R$ {total.toFixed(2)}</p>
            </div>
            <Button onClick={handleCheckout}>Ir para Pagamento</Button>
          </div>
        </div>
      )}
    </div>
  );
};

const Downloads = () => {
  const { user } = React.useContext(AuthContext);
  const [purchasedPhotos, setPurchasedPhotos] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const allOrders = db.getOrders();
    // Filter paid orders for this user
    const paidOrders = allOrders.filter(o => o.userId === user.id && o.status === 'PAID');
    const photos = paidOrders.flatMap(o => o.items);
    setPurchasedPhotos(photos);
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Meus Downloads</h1>
      {purchasedPhotos.length === 0 ? (
        <p className="text-gray-500">Você ainda não tem fotos disponíveis para download.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {purchasedPhotos.map((photo, idx) => (
            <div key={idx} className="bg-white p-2 rounded shadow">
              <img src={photo.url} alt="High Res" className="w-full h-auto rounded mb-2" />
              <a href={photo.url} target="_blank" rel="noreferrer" download className="block w-full text-center bg-green-600 text-white py-1 rounded text-sm hover:bg-green-700">
                <Download className="w-4 h-4 inline mr-1" /> Baixar Alta Res
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 3. Producer Pages
const ProducerDashboard = () => {
  const { user } = React.useContext(AuthContext);
  const [stats, setStats] = useState({ sales: 0, revenue: 0, pending: 0 });

  useEffect(() => {
    if (!user) return;
    // Calculate simulated stats based on mock DB
    const albums = db.getAlbums().filter(a => a.producerId === user.id);
    const myAlbumIds = albums.map(a => a.id);
    const allOrders = db.getOrders();

    let totalSales = 0;
    let totalRevenue = 0;

    allOrders.forEach(order => {
      order.items.forEach(item => {
        if (myAlbumIds.includes(item.albumId)) {
          if (order.status === 'PAID') {
            totalSales++;
            totalRevenue += item.price;
          }
        }
      });
    });

    const toReceive = totalRevenue * (1 - PLATFORM_FEE_PERCENT);
    // Simplified: assuming all revenue is pending for demo unless marked otherwise (backend usually handles payouts)
    setStats({ sales: totalSales, revenue: toReceive, pending: toReceive });
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard do Produtor</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-gray-500 text-sm font-medium uppercase">Vendas Realizadas</p>
          <p className="text-3xl font-bold text-gray-900">{stats.sales}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
          <p className="text-gray-500 text-sm font-medium uppercase">Saldo a Receber</p>
          <p className="text-3xl font-bold text-gray-900">R$ {stats.pending.toFixed(2)}</p>
          <p className="text-xs text-gray-400 mt-1">Já descontado {PLATFORM_FEE_PERCENT * 100}% da plataforma</p>
        </div>
      </div>
    </div>
  );
};

const ProducerAlbums = () => {
  const { user } = React.useContext(AuthContext);
  const [myAlbums, setMyAlbums] = useState<Album[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('10');
  const [tags, setTags] = useState('');

  // Photo Upload State
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoPrice, setPhotoPrice] = useState('');

  const refresh = () => {
    if (user) {
      setMyAlbums(db.getAlbums().filter(a => a.producerId === user.id));
    }
  };

  useEffect(() => {
    refresh();
  }, [user]);

  const handleCreateAlbum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    db.createAlbum(user.id, user.name, title, desc, parseFloat(price), tags.split(',').map(t => t.trim()));
    setIsModalOpen(false);
    refresh();
    // Reset form
    setTitle(''); setDesc(''); setPrice('10'); setTags('');
  };

  const handleDeleteAlbum = (id: string) => {
    if (window.confirm("Tem certeza? Esta ação não pode ser desfeita e você perderá o histórico deste álbum.")) {
      db.deleteAlbum(id);
      refresh();
    }
  };

  const openPhotoModal = (albumId: string) => {
    setSelectedAlbumId(albumId);
    const album = myAlbums.find(a => a.id === albumId);
    setPhotoPrice(album?.defaultPrice.toString() || '10');
    setPhotoUrl(`https://picsum.photos/seed/${Math.random()}/800/600`); // Random seed
    setIsPhotoModalOpen(true);
  };

  const handleAddPhoto = () => {
    if (selectedAlbumId) {
      db.addPhotoToAlbum(selectedAlbumId, {
        url: photoUrl,
        title: 'Foto Nova',
        price: parseFloat(photoPrice),
        isCover: false // Logic inside mockDb handles first photo as cover
      });
      setIsPhotoModalOpen(false);
      refresh();
      alert("Foto adicionada com sucesso!");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Meus Álbuns</h1>
        <Button onClick={() => setIsModalOpen(true)}>+ Criar Álbum</Button>
      </div>

      <div className="space-y-4">
        {myAlbums.map(album => (
          <div key={album.id} className="bg-white p-4 rounded-lg shadow flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div className="flex items-start mb-4 sm:mb-0">
              <img src={album.coverPhotoUrl || 'https://via.placeholder.com/100'} className="w-20 h-20 object-cover rounded mr-4" alt="Cover" />
              <div>
                <h3 className="font-bold text-lg">{album.title}</h3>
                <p className="text-sm text-gray-500">{new Date(album.createdAt).toLocaleDateString()} - {album.photos.length} fotos</p>
                <p className="text-xs text-red-400 mt-1">{MESSAGES.autoDeleteWarning}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="secondary" onClick={() => openPhotoModal(album.id)} className="text-xs">
                <Upload className="w-4 h-4 mr-1" /> Add Fotos
              </Button>
              <Button variant="danger" onClick={() => handleDeleteAlbum(album.id)} className="text-xs">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
        {myAlbums.length === 0 && <p className="text-gray-500">Nenhum álbum criado.</p>}
      </div>

      {/* Create Album Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Novo Álbum">
        <form onSubmit={handleCreateAlbum} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Título</label>
            <input required className="w-full border p-2 rounded" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium">Descrição</label>
            <textarea className="w-full border p-2 rounded" value={desc} onChange={e => setDesc(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Preço Padrão (R$)</label>
              <input type="number" step="0.5" required className="w-full border p-2 rounded" value={price} onChange={e => setPrice(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium">Tags (sep. vírgula)</label>
              <input className="w-full border p-2 rounded" value={tags} onChange={e => setTags(e.target.value)} placeholder="futebol, sub15..." />
            </div>
          </div>
          <Button type="submit" fullWidth>Criar Álbum</Button>
        </form>
      </Modal>

      {/* Upload Photo Modal (Simulated) */}
      <Modal isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} title="Adicionar Foto">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Simulação de Upload: Usaremos uma imagem aleatória.</p>
          <div className="h-40 bg-gray-200 flex items-center justify-center overflow-hidden rounded">
            <img src={photoUrl} className="h-full w-auto" alt="Preview" />
          </div>
          <div>
            <label className="block text-sm font-medium">Preço desta foto (R$)</label>
            <input type="number" step="0.5" className="w-full border p-2 rounded" value={photoPrice} onChange={e => setPhotoPrice(e.target.value)} />
          </div>
          <Button onClick={handleAddPhoto} fullWidth>Confirmar Upload</Button>
        </div>
      </Modal>
    </div>
  );
};

// 4. Admin Page
const AdminDashboard = () => {
  const [producers, setProducers] = useState<User[]>([]);
  const [report, setReport] = useState<any[]>([]);

  useEffect(() => {
    // Generate Report
    const allUsers = db.getUsers().filter(u => u.role === UserRole.PRODUCER);
    const allOrders = db.getOrders();
    const allAlbums = db.getAlbums();

    const data = allUsers.map(producer => {
      // Filter albums by this producer
      const prodAlbumIds = allAlbums.filter(a => a.producerId === producer.id).map(a => a.id);

      let soldCount = 0;
      let grossRevenue = 0;

      allOrders.forEach(o => {
        if (o.status === 'PAID') {
          o.items.forEach(item => {
            if (prodAlbumIds.includes(item.albumId)) {
              soldCount++;
              grossRevenue += item.price;
            }
          });
        }
      });

      const toPay = grossRevenue * (1 - PLATFORM_FEE_PERCENT);

      return {
        id: producer.id,
        name: producer.name,
        email: producer.email,
        soldCount,
        grossRevenue,
        toPay,
        status: 'PENDING' // In a real app check payouts table
      };
    });

    setReport(data);
  }, []);

  const handleMarkPaid = (producerId: string) => {
    const transactionId = prompt("Insira o ID da transação Pix para registro:");
    if (transactionId) {
      // In a real app, save to Payouts table. Here we just update local state for UI feedback.
      setReport(prev => prev.map(p => p.id === producerId ? { ...p, status: 'PAID', lastTx: transactionId } : p));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Painel Administrativo</h1>
        <div className="text-right">
          <p className="text-sm text-gray-500">Saldo na conta Admin (Pix: {PIX_KEY})</p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-700">Relatório de Produtores</h3>
          <Button variant="outline" className="text-xs">Exportar CSV</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produtor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendas (Qtd)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bruto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">A Pagar ({(1 - PLATFORM_FEE_PERCENT) * 100}%)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {report.map(r => (
                <tr key={r.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{r.name}</div>
                    <div className="text-sm text-gray-500">{r.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{r.soldCount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">R$ {r.grossRevenue.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">R$ {r.toPay.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${r.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {r.status === 'PAID' ? 'Pago' : 'Pendente'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {r.status !== 'PAID' && r.toPay > 0 && (
                      <button onClick={() => handleMarkPaid(r.id)} className="text-blue-600 hover:text-blue-900">
                        {MESSAGES.markAsPaidBtn}
                      </button>
                    )}
                    {r.status === 'PAID' && <span className="text-gray-400 text-xs">Tx: {r.lastTx}</span>}
                  </td>
                </tr>
              ))}
              {report.length === 0 && <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500">Nenhum produtor encontrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- Main App & Routing ---

const AppContent = () => {
  const { user } = React.useContext(AuthContext);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={!user ? <AuthPage /> : <Navigate to={user.role === UserRole.ADMIN ? "/admin/dashboard" : user.role === UserRole.PRODUCER ? "/producer/dashboard" : "/client/gallery"} />} />

          {/* Replaced specific Auth Routes with unified Quick Access Page */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route path="/admin/login" element={<AuthPage />} />

          {/* Client Routes */}
          <Route path="/client/gallery" element={user && user.role === UserRole.CLIENT ? <ClientGallery /> : <Navigate to="/login" />} />
          <Route path="/client/album/:id" element={user && user.role === UserRole.CLIENT ? <AlbumDetail /> : <Navigate to="/login" />} />
          <Route path="/client/cart" element={user && user.role === UserRole.CLIENT ? <Cart /> : <Navigate to="/login" />} />
          <Route path="/client/downloads" element={user && user.role === UserRole.CLIENT ? <Downloads /> : <Navigate to="/login" />} />

          {/* Producer Routes */}
          <Route path="/producer/dashboard" element={user && user.role === UserRole.PRODUCER ? <ProducerDashboard /> : <Navigate to="/login" />} />
          <Route path="/producer/albums" element={user && user.role === UserRole.PRODUCER ? <ProducerAlbums /> : <Navigate to="/login" />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={user && user.role === UserRole.ADMIN ? <AdminDashboard /> : <Navigate to="/admin/login" />} />

          {/* Public Pages */}
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>

      <footer className="bg-gray-800 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-bold text-white mb-2">{APP_NAME}</p>
          <div className="flex justify-center space-x-4 text-sm mb-4">
            <Link to="/privacy" className="hover:text-white transition-colors">Política de Privacidade</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Termos de Uso</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contato</Link>
          </div>
          <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} LG2 Produções. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  // Auth State
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, role: UserRole, password?: string) => {
    if (role === UserRole.ADMIN) {
      if (password === ADMIN_PASSWORD) {
        setUser({ id: 'admin-01', name: 'Administrador', email, role: UserRole.ADMIN });
      } else {
        throw new Error("Senha incorreta");
      }
    } else {
      // Simple User login
      const found = db.loginUser(email);
      if (found) setUser(found);
      else throw new Error("Usuário não encontrado");
    }
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (data: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      db.updateUser(updatedUser);
    }
  };

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (item: CartItem) => {
    // Avoid duplicates
    if (!cartItems.find(i => i.photoId === item.photoId)) {
      setCartItems([...cartItems, item]);
    }
  };

  const removeFromCart = (photoId: string) => {
    setCartItems(cartItems.filter(i => i.photoId !== photoId));
  };

  const clearCart = () => setCartItems([]);

  // Mock Cron Job (Runs once on mount)
  useEffect(() => {
    // Access db getter triggers the filter logic internally
    db.getAlbums();
    console.log("System check: Expired albums cleaned up.");
  }, []);

  return (
    <HashRouter>
      <AuthContext.Provider value={{ user, login, logout, updateProfile }}>
        <CartContext.Provider value={{ items: cartItems, addToCart, removeFromCart, clearCart }}>
          <AppContent />
        </CartContext.Provider>
      </AuthContext.Provider>
    </HashRouter>
  );
}