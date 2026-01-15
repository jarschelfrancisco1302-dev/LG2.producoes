import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Users, Shield } from 'lucide-react';
import { Button } from '../components/Button';
import { AuthModal } from '../components/AuthModal';

export const AuthPage = () => {
    const [showAuthModal, setShowAuthModal] = useState(false);
    const navigate = useNavigate();

    const handleSuccess = () => {
        setShowAuthModal(false);
        // A navegação será feita automaticamente pelo useEffect do App
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-4xl font-extrabold text-gray-900">
                        Acesso ao Sistema
                    </h2>
                    <p className="mt-2 text-center text-gray-600">
                        Selecione seu perfil ou faça login para continuar.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 max-w-2xl mx-auto">

                    {/* Card Cliente */}
                    <div
                        onClick={() => setShowAuthModal(true)}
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
                        onClick={() => setShowAuthModal(true)}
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
                        onClick={() => setShowAuthModal(true)}
                        className="flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
                    >
                        <Shield className="w-4 h-4 mr-2" />
                        Acesso Administrativo
                    </button>
                </div>
            </div>

            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                onSuccess={handleSuccess}
            />
        </div>
    );
};
