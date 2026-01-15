import React, { useState } from 'react';
import { UserRole } from '../types';
import { Button } from './Button';
import { Modal } from './Modal';
import { authService } from '../services/authService';
import { Camera, Mail, Lock, User as UserIcon } from 'lucide-react';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (mode === 'signup') {
                if (formData.password !== formData.confirmPassword) {
                    throw new Error('As senhas não coincidem');
                }
                await authService.signUp(formData.email, formData.password, formData.name, role);
                alert('Conta criada com sucesso! Faça login para continuar.');
                setMode('signin');
            } else {
                await authService.signIn(formData.email, formData.password);
                onSuccess();
                onClose();
            }
        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({ email: '', password: '', name: '', confirmPassword: '' });
        setError('');
    };

    const switchMode = () => {
        setMode(mode === 'signin' ? 'signup' : 'signin');
        resetForm();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={mode === 'signin' ? 'Entrar' : 'Criar Conta'}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signup' && (
                    <>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tipo de Conta
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRole(UserRole.CLIENT)}
                                    className={`p-3 rounded-md border-2 transition-all ${role === UserRole.CLIENT
                                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                                            : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <UserIcon className="w-5 h-5 mx-auto mb-1" />
                                    <span className="text-sm font-medium">Cliente</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole(UserRole.PRODUCER)}
                                    className={`p-3 rounded-md border-2 transition-all ${role === UserRole.PRODUCER
                                            ? 'border-green-500 bg-green-50 text-green-700'
                                            : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <Camera className="w-5 h-5 mx-auto mb-1" />
                                    <span className="text-sm font-medium">Produtor</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                <UserIcon className="w-4 h-4 mr-1" />
                                Nome Completo
                            </label>
                            <input
                                type="text"
                                required
                                className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                        <Mail className="w-4 h-4 mr-1" />
                        E-mail
                    </label>
                    <input
                        type="email"
                        required
                        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                        <Lock className="w-4 h-4 mr-1" />
                        Senha
                    </label>
                    <input
                        type="password"
                        required
                        minLength={6}
                        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                    {mode === 'signup' && (
                        <p className="text-xs text-gray-500 mt-1">Mínimo de 6 caracteres</p>
                    )}
                </div>

                {mode === 'signup' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                            <Lock className="w-4 h-4 mr-1" />
                            Confirmar Senha
                        </label>
                        <input
                            type="password"
                            required
                            minLength={6}
                            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        />
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                        {error}
                    </div>
                )}

                <Button type="submit" fullWidth disabled={loading}>
                    {loading ? 'Processando...' : mode === 'signin' ? 'Entrar' : 'Criar Conta'}
                </Button>

                <div className="text-center pt-2 border-t">
                    <button
                        type="button"
                        onClick={switchMode}
                        className="text-sm text-blue-600 hover:underline"
                    >
                        {mode === 'signin' ? 'Não tem uma conta? Cadastre-se' : 'Já tem uma conta? Entre'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};
