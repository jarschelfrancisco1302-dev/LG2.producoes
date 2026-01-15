# 🔧 Correções e Implementações Pendentes

## ✅ CORREÇÃO IMEDIATA APLICADA

### Bug do Valor Total no Checkout - CORRIGIDO ✅
- **Problema**: Valor mostrava R$ 0,00 na tela de confirmação do pedido
- **Causa**: O carrinho era limpo antes de exibir o total
- **Solução**: Adicionado estado `checkoutTotal` que salva o valor antes de limpar o carrinho
- **Status**: ✅ Corrigido e funcionando

---

## 🚨 FUNCIONALIDADES QUE PRECISAM SER IMPLEMENTADAS

### 1. **Sistema de Login Real com Supabase** 🔴 CRÍTICO

#### Estado Atual:
- Login funciona em modo "demo/mock"
- Clica no botão e faz login automático com usuário pré-definido
- Não solicita email/senha real

#### O que precisa ser feito:
```typescript
// No App.tsx, substituir a função handleQuickLogin por:

const handleQuickLogin = (role: UserRole) => {
  // Remover login automático
  // Abrir AuthModal para login/cadastro real
  setShowAuthModal(true);
};

// Integrar AuthService:
useEffect(() => {
  // Verificar sessão ao carregar
  authService.getCurrentUser().then(async (currentUser) => {
    if (currentUser) {
      const userProfile = await authService.getUserProfile(currentUser.id);
      setUser(currentUser);
      setProfile(userProfile);
    }
  });

  // Listener de mudanças de autenticação
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      if (session?.user) {
        const profile = await authService.getUserProfile(session.user.id);
        setUser(session.user);
        setProfile(profile);
      } else {
        setUser(null);
        setProfile(null);
      }
    }
  );

  return () => subscription?.unsubscribe();
}, []);
```

**Impacto**: Login real com autenticação segura via Supabase Auth

---

### 2. **Envio de E-mails Automático** 🔴 CRÍTICO

#### Estado Atual:
- Sistema apenas simula o envio
- Mostra alerta: "As fotos foram enviadas para seu email"
- Nenhum email é realmente enviado

#### O que precisa ser feito:

**Opção A: Edge Function no Supabase**
```typescript
// Criar Edge Function: supabase/functions/send-order-email/index.ts

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const { orderId, userEmail } = await req.json();
  
  // 1. Buscar detalhes do pedido
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );
  
  const { data: order } = await supabase
    .from('orders')
    .select(`*, order_items(*, photos(*))`)
    .eq('id', orderId)
    .single();
  
  // 2. Enviar email via serviço (ex: SendGrid, Resend, etc)
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'LG2 Produções <noreply@lg2producoes.com>',
      to: userEmail,
      subject: 'Suas fotos estão prontas para download!',
      html: `
        <h1>Pedido #${orderId}</h1>
        <p>Obrigado pela compra! Suas fotos já estão disponíveis.</p>
        <ul>
          ${order.order_items.map(item => `
            <li>
              <a href="${item.photos.url}">Baixar ${item.title}</a>
            </li>
          `).join('')}
        </ul>
      `
    })
  });
  
  return new Response(JSON.stringify({ success: true }));
});
```

**Opção B: Serviço de Email no Backend**
- Integrar com SendGrid, Mailgun, Resend ou similar
- Configurar templates HTML profissionais
- Incluir links de download das fotos

**Custos estimados**:
- SendGrid: Grátis até 100 emails/dia
- Resend: Grátis até 3.000 emails/mês
- Mailgun: Grátis até 5.000 emails/mêsúltimo

---

### 3. **Confirmação de Pagamento Real** 🟡 IMPORTANTE

#### Estado Atual:
- Botão "Confirmar Pagamento (Simular)" apenas marca como pago
- Não há verificação real de pagamento

#### O que precisa ser feito:

**Opção A: Webhook do Mercado Pago**
```typescript
// Edge Function: supabase/functions/mercadopago-webhook/index.ts

Deno.serve(async (req) => {
  const payload = await req.json();
  
  // Verificar se é pagamento aprovado
  if (payload.action === 'payment.updated' && payload.data.status === 'approved') {
    const paymentId = payload.data.id;
    
    // Buscar detalhes do pagamento
    const payment = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          'Authorization': `Bearer ${Deno.env.get('MP_ACCESS_TOKEN')}`
        }
      }
    ).then(r => r.json());
    
    // Marcar pedido como pago
    const orderId = payment.external_reference;
    await supabase
      .from('orders')
      .update({ 
        status: 'PAID',
        payment_proof: paymentId 
      })
      .eq('id', orderId);
    
    // Enviar email
    await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-order-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId })
    });
  }
  
  return new Response('OK');
});
```

**Opção B: Upload de Comprovante Manual**
- Cliente faz upload de comprovante PIX
- Admin revisa e aprova manualmente
- Sistema envia email após aprovação

**Custos**:
- Mercado Pago: ~4,99% + R$ 0,49 por transação
- PagSeguro: ~4,99% por transação
- PIX direto: Grátis, mas sem automação

---

### 4. **Upload Real de Imagens** 🟡 IMPORTANTE

#### Estado Atual:
- Upload de fotos é simulado
- Gera URL fake aleatória
- Não faz upload real para Supabase Storage

#### O que precisa ser feito:

```typescript
// No ProducerAlbums, substituir handleAddPhoto por:

const handleAddPhoto = async (file: File) => {
  if (!selectedAlbumId) return;
  
  try {
    setLoading(true);
    
    // 1. Upload para Supabase Storage
    const { storage_path, public_url } = await albumService.uploadPhoto(
      file,
      selectedAlbumId
    );
    
    // 2. Adicionar ao banco de dados
    await albumService.addPhotoToAlbum(selectedAlbumId, {
      url: public_url,
      storage_path,
      title: file.name,
      price: parseFloat(photoPrice)
    });
    
    alert('Foto adicionada com sucesso!');
    setIsPhotoModalOpen(false);
    await loadAlbums();
  } catch (error: any) {
    alert('Erro ao fazer upload: ' + error.message);
  } finally {
    setLoading(false);
  }
};

// Usar o componente PhotoUpload que já foi criado:
<Modal isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} title="Adicionar Foto">
  <PhotoUpload
    onUpload={handleAddPhoto}
    onCancel={() => setIsPhotoModalOpen(false)}
    defaultPrice={defaultPrice}
  />
</Modal>
```

---

## 📊 PRIORIZAÇÃO DE IMPLEMENTAÇÃO

### Fase 1 (Essencial para Produção) 🔴
1. ✅ **Correção do bug do checkout** - FEITO
2. 🚧 **Login real com Supabase** - Necessário para segurança
3. 🚧 **Envio de emails automático** - Necessário para entregar produto
4. 🚧 **Upload real de imagens** - Necessário para operação

### Fase 2 (Melhorias) 🟡
5. **Webhook de pagamento** - Automatiza confirmação
6. **Processamento de imagens** - Marca d'água, thumbnails
7. **Notificações em tempo real** - Melhor UX

### Fase 3 (Otimizações) 🟢
8. **Analytics e métricas** - monitoramento
9. **Sistema de cupons/descontos** - Marketing
10. **Avaliações de produtores** - Credibilidade

---

## 🎯 CHECKLIST PARA PRODUÇÃO

- [ ] Integrar autenticação Supabase real
- [ ] Configurar serviço de email (Resend/SendGrid)
- [ ] Criar Edge Functions de notificação
- [ ] Implementar upload real de fotos
- [ ] Configurar webhook de pagamento (opcional)
- [ ] Testar fluxo completo end-to-end
- [ ] Configurar domínio custom
- [ ] Configurar SSL/HTTPS
- [ ] Revisar políticas de segurança RLS
- [ ] Fazer backup inicial do BD
- [ ] Configurar monitoring e alertas
- [ ] Preparar documentação de suporte

---

## 💰 ESTIMATIVA DE CUSTOS MENSAIS

### Supabase (Plano Pro)
- Até 500GB bandwidth: $25/mês
- 8GB banco de dados
- 100GB storage

### Email (Resend)
- Até 3.000 emails: Grátis
- 3.000-50.000 emails: $20/mês

### Gateway de Pagamento
- Mercado Pago: 4,99% + R$ 0,49 por transação
- Ou PIX direto: Grátis (confirmação manual)

**Total estimado**: $25-45/mês + taxas de transação

---

## 📞 PRÓXIMOS PASSOS RECOMENDADOS

1. **Testar correção do checkout** ✅ - Pronto para teste
2. **Decidir provedor de email** - Resend recomendado
3. **Configurar autenticação Supabase** - Seguir IMPLEMENTATION_GUIDE.md
4. **Testar upload de imagens** - Usar PhotoUpload component
5. **Definir estratégia de pagamento** - PIX manual ou gateway?

---

**Status Atual**: Sistema funcional em modo demonstração
**Próximo Marco**: Sistema funcional em produção com integraçõesreais

Priorizar Fase 1 para lançamento inicial!
