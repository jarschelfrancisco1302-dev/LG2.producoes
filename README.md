# LG2 Produções

Uma plataforma completa para produtores de fotos de eventos esportivos venderem suas fotos digitalmente.

## 🚀 Tecnologias

- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Authentication + Storage)
- **Estilização**: Tailwind CSS
- **Roteamento**: React Router DOM v7
- **Ícones**: Lucide React

## 📦 Instalação

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
# Copie .env.example para .env e preencha as credenciais do Supabase

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🔧 Configuração do Supabase

O projeto está configurado com:
- ✅ Autenticação de usuários (email/senha)
- ✅ Banco de dados PostgreSQL com RLS ativado
- ✅ Storage para upload de fotos
- ✅ Buskets: `photos` (público) e `payments` (privado)

### Estrutura do Banco de Dados

- `profiles` - Perfis de usuários (CLIENT, PRODUCER, ADMIN)
- `albums` - Álbuns de fotos de eventos
- `photos` - Fotos individuais
- `orders` - Pedidos de compra
- `order_items` - Itens dos pedidos
- `payouts` - Pagamentos para produtores

## 🎯 Funcionalidades

### Para Clientes
- ✅ Navegar galeria de eventos
- ✅ Visualizar fotos com preview (baixa resolução + marca d'água)
- ✅ Adicionar fotos ao carrinho
- ✅ Realizar pagamento via PIX
- ✅ Baixar fotos em alta resolução após pagamento

### Para Produtores
- ✅ Criar e gerenciar álbuns de eventos
- 🚧 Upload de fotos com preview
- ✅ Visualizar dashboard com estatísticas de vendas
- ✅ Receber pagamentos via PIX (descontado 7,5% de taxa)
- ⚠️ Álbuns são excluídos automaticamente após 30 dias

### Para Administradores
- ✅ Visualizar todos produtores e vendas
- ✅ Marcar pagamentos como processados
- ✅ Acesso protegido por senha

## 📁 Estrutura do Projeto

```
lg2-produções/
├── components/
│   ├── Button.tsx         # Componente de botão reutilizável
│   ├── Modal.tsx          # Modal genérico
│   ├── AuthModal.tsx      # Modal de autenticação
│   └── PhotoUpload.tsx    # Componente de upload de fotos
├── pages/
│   ├── AuthPage.tsx       # Página de login/registro
│   ├── PrivacyPage.tsx    # Política de privacidade
│   ├── TermsPage.tsx      # Termos de uso
│   └── ContactPage.tsx    # Página de contato
├── services/
│   ├── authService.ts     # Serviço de autenticação
│   ├── albumService.ts    # Serviço de álbuns e fotos
│   ├── orderService.ts    # Serviço de pedidos
│   └── mockDb.ts          # BD mockado (legado)
├── lib/
│   └── supabase.ts        # Cliente Supabase configurado
├── App.tsx                # Componente principal
├── types.ts               # Tipos TypeScript
└── constants.ts           # Constantes da aplicação
```

## 🔐 Segurança

- Row Level Security (RLS) ativado em todas as tabelas
- Autenticação via Supabase Auth
- Validação de tipos com TypeScript
- Storage com políticas de acesso específicas

## 💰 Sistema de Pagamentos

- Pagamento via PIX
- Taxa da plataforma: 7,5%
- QR Code gerado automaticamente
- Confirmação manual de pagamentos pelo admin

## 🎨 Design

- Interface moderna e responsiva
- Tema claro com cores vibrantes
- Animações suaves
- compatível com mobile

## 📝 Status do Projeto

### ✅ Implementado
- Sistema de autenticação completo
- Banco de dados configurado
- Interface de usuário
- Sistema de carrinho
- Páginas institucionais (Privacidade, Termos, Contato)

### 🚧 Em Desenvolvimento
- Integração completa com Supabase nas páginas
- Upload real de fotos para Storage
- Processamento de pagamentos
- Dashboard do produtor funcional

### 📋 Próximos Passos
1. Finalizar integração Supabase em todas as páginas
2. Implementar upload de fotos para Supabase Storage
3. Adicionar processamento de imagens (resize, watermark)
4. Integrar API de pagamentos real
5. Implementar e-mails transacionais
6. Adicionar testes automatizados

## 🤝 Contribuindo

Este é um projeto privado. Para questões ou sugestões, entre em contato.

## 📄 Licença

Todos os direitos reservados © 2026 LG2 Produções
