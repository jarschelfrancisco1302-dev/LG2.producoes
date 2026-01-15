import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from '../components/Button';

export const ContactPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, send this to a backend
        console.log('Contact form submitted:', formData);
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 3000);
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">Entre em Contato</h1>
                <p className="text-lg text-gray-600">
                    Estamos aqui para ajudar! Envie sua mensagem e responderemos em breve.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Contact Form */}
                <div className="bg-white rounded-lg shadow-md p-8">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-6">Envie uma Mensagem</h2>

                    {submitted ? (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                            <div className="text-green-600 mb-2">
                                <Send className="w-12 h-12 mx-auto" />
                            </div>
                            <h3 className="text-lg font-semibold text-green-900 mb-2">Mensagem Enviada!</h3>
                            <p className="text-green-700">Obrigado pelo contato. Responderemos em breve.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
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

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Assunto
                                </label>
                                <select
                                    required
                                    className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                >
                                    <option value="">Selecione um assunto</option>
                                    <option value="support">Suporte Técnico</option>
                                    <option value="payment">Dúvidas sobre Pagamento</option>
                                    <option value="producer">Informações para Produtores</option>
                                    <option value="other">Outro</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Mensagem
                                </label>
                                <textarea
                                    required
                                    rows={5}
                                    className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                />
                            </div>

                            <Button type="submit" fullWidth>
                                <Send className="w-4 h-4 mr-2" />
                                Enviar Mensagem
                            </Button>
                        </form>
                    )}
                </div>

                {/* Contact Information */}
                <div className="space-y-6">
                    <div className="bg-white rounded-lg shadow-md p-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Informações de Contato</h2>

                        <div className="space-y-4">
                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    <Mail className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-gray-900">E-mail</h3>
                                    <a href="mailto:contato@lg2producoes.com.br" className="text-blue-600 hover:underline">
                                        contato@lg2producoes.com.br
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    <Phone className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-gray-900">Telefone / WhatsApp</h3>
                                    <a href="tel:+5549999825638" className="text-blue-600 hover:underline">
                                        (49) 99982-5638
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    <MapPin className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-gray-900">Localização</h3>
                                    <p className="text-gray-600">
                                        Santa Catarina, Brasil
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                        <h3 className="text-lg font-semibold text-blue-900 mb-2">Horário de Atendimento</h3>
                        <p className="text-blue-700">
                            Segunda a Sexta: 9h às 18h<br />
                            Sábado: 9h às 13h<br />
                            Domingo: Fechado
                        </p>
                    </div>

                    <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                        <h3 className="text-lg font-semibold text-green-900 mb-2">Resposta Rápida</h3>
                        <p className="text-green-700">
                            Normalmente respondemos em até 24 horas úteis. Para questões urgentes,
                            entre em contato via WhatsApp.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
