import React from 'react';
import { Shield } from 'lucide-react';

export const PrivacyPage = () => {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="bg-white rounded-lg shadow-md p-8">
                <div className="flex items-center mb-6">
                    <Shield className="w-8 h-8 text-blue-600 mr-3" />
                    <h1 className="text-3xl font-bold text-gray-900">Política de Privacidade</h1>
                </div>

                <div className="prose prose-blue max-w-none">
                    <p className="text-gray-600 mb-4">
                        <strong>Última atualização:</strong> {new Date().toLocaleDateString('pt-BR')}
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">1. Informações que Coletamos</h2>
                    <p className="text-gray-700 mb-4">
                        A LG2 Produções coleta as seguintes informações quando você utiliza nossa plataforma:
                    </p>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Dados de cadastro (nome, e-mail, telefone, CPF)</li>
                        <li>Informações de pagamento (chave PIX)</li>
                        <li>Fotos enviadas por produtores</li>
                        <li>Histórico de compras e downloads</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">2. Como Usamos Suas Informações</h2>
                    <p className="text-gray-700 mb-4">
                        Utilizamos suas informações para:
                    </p>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Processar suas compras e pagamentos</li>
                        <li>Enviar fotos adquiridas por e-mail</li>
                        <li>Gerenciar álbuns de produtores</li>
                        <li>Melhorar nossos serviços</li>
                        <li>Comunicar atualizações importantes</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">3. Compartilhamento de Dados</h2>
                    <p className="text-gray-700 mb-4">
                        Não compartilhamos seus dados pessoais com terceiros, exceto:
                    </p>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Quando necessário para processar pagamentos</li>
                        <li>Quando exigido por lei</li>
                        <li>Com produtores, apenas informações necessárias para cumprimento de pedidos</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">4. Segurança</h2>
                    <p className="text-gray-700 mb-4">
                        Implementamos medidas de segurança para proteger suas informações, incluindo:
                    </p>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Criptografia de dados sensíveis</li>
                        <li>Acesso restrito a informações pessoais</li>
                        <li>Monitoramento contínuo de segurança</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">5. Seus Direitos</h2>
                    <p className="text-gray-700 mb-4">
                        Você tem o direito de:
                    </p>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Acessar seus dados pessoais</li>
                        <li>Corrigir informações incorretas</li>
                        <li>Solicitar exclusão de sua conta</li>
                        <li>Revogar consentimentos</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6. Retenção de Dados</h2>
                    <p className="text-gray-700 mb-4">
                        Álbuns são automaticamente excluídos 30 dias após a criação. Outros dados são mantidos
                        conforme necessário para cumprimento de obrigações legais e contratuais.
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">7. Contato</h2>
                    <p className="text-gray-700 mb-4">
                        Para questões sobre privacidade, entre em contato através da nossa página de contato.
                    </p>
                </div>
            </div>
        </div>
    );
};
