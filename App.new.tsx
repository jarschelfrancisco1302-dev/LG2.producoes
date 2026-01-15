import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useParams, Link } from 'react-router-dom';
import { Camera, ShoppingCart, User as UserIcon, LogOut, Upload, Trash2, Download, Menu, X, CheckCircle, Shield, Users, Settings, CreditCard, Phone, FileText, Mail } from 'lucide-react';
import { User, UserRole, CartItem } from './types';
import { APP_NAME, MESSAGES, PIX_KEY, PLATFORM_FEE_PERCENT } from './constants';
import { Button } from './components/Button';
import { Modal } from './components/Modal';
import { AuthModal } from './components/AuthModal';
import { PhotoUpload } from './components/PhotoUpload';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { ContactPage } from './pages/ContactPage';
import { authService } from './services/authService';
import { albumService } from './services/albumService';
import { orderService } from './services/orderService';

// --- Contexts ---
const AuthContext = React.createContext<{
    user: User | null;
    profile: any | null;
    logout: () => void;
    updateProfile: (data: Partial<User>) => void;
    refreshProfile: () => void;
}>({ user: null, profile: null, logout: () => { }, updateProfile: () => { }, refreshProfile: () => { } });

const CartContext = React.createContext<{
    items: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (photoId: string) => void;
    clearCart: () => void;
}>({ items: [], addToCart: () => { }, removeFromCart: () => { }, clearCart: () => { } });

// --- Components ---

// Settings Modal
const UserSettingsModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const { profile, updateProfile, refreshProfile } = React.useContext(AuthContext);
    const [formData, setFormData] = useState({
        name: '',
        cpf: '',
        phone: '',
        pix_key: ''
    });

    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name || '',
                cpf: profile.cpf || '',
                phone: profile.phone || '',
                pix_key: profile.pix_key || ''
            });
        }
    }, [profile, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await authService.updateProfile(profile.id, {
                name: formData.name,
                cpf: formData.cpf,
                phone: formData.phone,
                pix_key: formData.pix_key
            });
            await refreshProfile();
            alert("Dados atualizados com sucesso!");
            onClose();
        } catch (error: any) {
            alert("Erro ao atualizar: " + error.message);
        }
    };

    if (!profile) return null;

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
                        value={profile.email}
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
                        value={formData.pix_key} onChange={e => setFormData({ ...formData, pix_key: e.target.value })}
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
    const { profile, logout } = React.useContext(AuthContext);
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
                        <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
                            <Camera className="h-8 w-8 text-blue-600 mr-2" />
                            <span className="font-bold text-xl tracking-tight text-gray-900">{APP_NAME}</span>
                        </div>

                        <div className="hidden md:flex items-center space-x-4">
                            {profile ? (
                                <>
                                    {profile.role === 'CLIENT' && (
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
                                    {profile.role === 'PRODUCER' && (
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
                                    {profile.role === 'ADMIN' && (
                                        <button
                                            onClick={() => navigate('/admin/dashboard')}
                                            className="text-red-600 hover:text-red-800 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                                        >
                                            <Shield className="w-4 h-4 mr-1" /> Área Admin
                                        </button>
                                    )}

                                    {profile.role === 'CLIENT' && (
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
                                            <span className="ml-2 text-sm font-medium text-gray-700">{profile.name}</span>
                                        </button>

                                        {isUserDropdownOpen && (
                                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                                                <div className="px-4 py-2 border-b">
                                                    <p className="text-sm font-bold text-gray-900">{profile.name}</p>
                                                    <p className="text-xs text-gray-500 truncate">{profile.email}</p>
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

                {isMenuOpen && (
                    <div className="md:hidden bg-white border-t border-gray-200">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                            {profile ? (
                                <>
                                    <div className="px-3 py-2 text-gray-500 text-sm">Olá, {profile.name}</div>
                                    {profile.role === 'CLIENT' && (
                                        <>
                                            <a onClick={() => { navigate('/client/gallery'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">Galeria</a>
                                            <a onClick={() => { navigate('/client/cart'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">Carrinho ({items.length})</a>
                                            <a onClick={() => { navigate('/client/downloads'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">Meus Downloads</a>
                                        </>
                                    )}
                                    {profile.role === 'PRODUCER' && (
                                        <>
                                            <a onClick={() => { navigate('/producer/dashboard'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">Dashboard</a>
                                            <a onClick={() => { navigate('/producer/albums'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">Gerenciar Álbuns</a>
                                        </>
                                    )}
                                    {profile.role === 'ADMIN' && (
                                        <a onClick={() => { navigate('/admin/dashboard'); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 cursor-pointer">Admin</a>
                                    )}
                                    <a onClick={() => { setIsSettingsOpen(true); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 flex items-center cursor-pointer">
                                        <Settings className="w-4 h-4 mr-2" /> Meus Dados
                                    </a>
                                    <a onClick={() => { logout(); toggleMenu() }} className="block px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 cursor-pointer">Sair</a>
                                </>
                            ) : null}
                        </div>
                    </div>
                )}
            </nav>
            <UserSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </>
    );
};

// Continue no próximo arquivo devido ao tamanho...
export default function App() {
    return <div>App em construção - verificando espaço</div>;
}
