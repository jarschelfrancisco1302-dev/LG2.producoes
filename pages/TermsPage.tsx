import React from 'react';
import { FileText } from 'lucide-react';

export const TermsPage = () => {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="bg-white rounded-lg shadow-md p-8">
                <div className="flex items-center mb-6">
                    <FileText className="w-8 h-8 text-blue-600 mr-3" />
                    <h1 className="text-3xl font-bold text-gray-900">Termos de Uso</h1>
                </div>

                <div className="prose prose-blue max-w-none">
                    <p className="text-gray-600 mb-4">
                        <strong>Última atualização:</strong> {new Date().toLocaleDateString('pt-BR')}
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">1. Aceitação dos Termos</h2>
                    <p className="text-gray-700 mb-4">
                        Ao acessar e usar a plataforma LG2 Produções, você concorda com estes Termos de Uso.
                        Se você não concorda com estes termos, não utilize a plataforma.
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">2. Descrição do Serviço</h2>
                    <p className="text-gray-700 mb-4">
                        A LG2 Produções é uma plataforma que conecta produtores de fotos de eventos esportivos
                        com clientes interessados em adquirir essas fotos.
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">3. Cadastro e Conta</h2>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Você deve fornecer informações verdadeiras e atualizadas</li>
                        <li>Você é responsável por manter a segurança de sua senha</li>
                        <li>Não compartilhe sua conta com terceiros</li>
                        <li>Notifique-nos imediatamente sobre qualquer uso não autorizado</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">4. Para Clientes</h2>
                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2">4.1 Compras</h3>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>As fotos são vendidas em formato digital de alta resolução</li>
                        <li>O pagamento é realizado via PIX</li>
                        <li>Após confirmação do pagamento, as fotos são enviadas por e-mail</li>
                        <li>Não há direito de arrependimento após o envio das fotos</li>
                    </ul>

                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2">4.2 Uso das Fotos</h3>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>As fotos adquiridas são para uso pessoal</li>
                        <li>É proibido revender ou redistribuir as fotos</li>
                        <li>É proibido usar as fotos para fins comerciais sem autorização</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">5. Para Produtores</h2>
                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2">5.1 Conteúdo</h3>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Você garante ter todos os direitos das fotos enviadas</li>
                        <li>Você é responsável pelo conteúdo das fotos</li>
                        <li>Fotos com conteúdo ilegal ou ofensivo serão removidas</li>
                        <li>Álbuns são automaticamente excluídos após 30 dias</li>
                    </ul>

                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2">5.2 Pagamentos</h3>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>A plataforma retém 7,5% de taxa sobre cada venda</li>
                        <li>Pagamentos são processados via PIX cadastrado no perfil</li>
                        <li>É responsabilidade do produtor manter a chave PIX atualizada</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6. Propriedade Intelectual</h2>
                    <p className="text-gray-700 mb-4">
                        Os produtores mantêm todos os direitos autorais das fotos. A plataforma recebe apenas
                        licença limitada para exibir e distribuir as fotos conforme necessário para operar o serviço.
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">7. Exclusão de Garantias</h2>
                    <p className="text-gray-700 mb-4">
                        O serviço é fornecido "como está". Não garantimos que o serviço será ininterrupto ou
                        livre de erros.
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">8. Limitação de Responsabilidade</h2>
                    <p className="text-gray-700 mb-4">
                        A LG2 Produções não se responsabiliza por:
                    </p>
                    <ul className="list-disc pl-6 text-gray-700 mb-4">
                        <li>Disputas entre produtores e clientes</li>
                        <li>Qualidade das fotos vendidas</li>
                        <li>Atrasos na entrega causados por problemas técnicos</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">9. Modificações</h2>
                    <p className="text-gray-700 mb-4">
                        Reservamo-nos o direito de modificar estes termos a qualquer momento. Continuando a
                        usar a plataforma após as modificações, você aceita os novos termos.
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">10. Lei Aplicável</h2>
                    <p className="text-gray-700 mb-4">
                        Estes termos são regidos pelas leis brasileiras. Qualquer disputa será resolvida nos
                        tribunais do Brasil.
                    </p>
                </div>
            </div>
        </div>
    );
};
