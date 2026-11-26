# PROMPT COMPLETO — PLATAFORMA DIGITAL ABRUDI

## Materiais de Construção

> **Objetivo:** desenvolver uma plataforma empresarial completa para a ABRUDI – Materiais de Construção, com website público, catálogo e encomendas online, portal de clientes, portal de funcionários e painel de administração. A plataforma deve ser totalmente funcional, segura, bilingue (português e francês) e adaptável a telemóveis, tablets e computadores.

---

## 0. Documentos de referência

| Ficheiro | Conteúdo |
|---|---|
| `PROMPT-ABRUDI-plataforma.md` | Este documento: requisitos funcionais e técnicos |
| `LOGO-GUIDELINES.md` | Regras de uso do logótipo, cores, áreas de proteção e tamanhos |
| `assets/logo/` | Logótipo original (referência, com fundo verde) |
| `assets/designs/` | Desenhos de referência: site, painel de administração, portal do cliente, portal do funcionário e versão mobile |

Estas indicações têm prioridade sobre qualquer interpretação livre. Em caso de conflito entre um desenho e este documento, este documento prevalece.

---

## 1. Identidade visual e referências

Utilizar **apenas** o logótipo original e as versões derivadas definidas em `LOGO-GUIDELINES.md`. Nunca recriar o símbolo.

### Direção visual

- Verde e branco como cores da marca. Valores de referência em `LOGO-GUIDELINES.md`, secção 3.
- Verde-escuro para navegação, cabeçalhos e áreas institucionais.
- Verde vivo para botões principais, ações e estados positivos.
- Branco e cinzentos muito claros como fundos.
- Tipografia moderna, legível e profissional, com hierarquia clara entre títulos, subtítulos e corpo de texto.
- Cartões com cantos discretamente arredondados, sombras suaves e espaçamento consistente.
- Ícones simples e coerentes, de um único conjunto.
- Evitar excesso de efeitos, cores ou elementos decorativos.

### Referências visuais

Os desenhos são referências de **estrutura e estilo**. Não copiar:

- Textos com erros ou de demonstração.
- Dados fictícios (nomes como "Orson Lopes", "Carlos Mendes" ou "Ana Pereira", encomendas, valores, contadores).
- Preços (por exemplo, Cimento Holcim a €5,90), stock, telefones, morada ("Marseille, France") ou redes sociais.
- Testemunhos ("Excelente serviço…"), que só podem ser usados se forem reais e autorizados.

Utilizar dados reais apenas quando forem fornecidos pela empresa. Caso contrário, usar dados demonstrativos claramente identificados como demonstração.

---

## 2. Estrutura geral da plataforma

Criar cinco áreas integradas:

1. **Website público:** apresentação da empresa, serviços e produtos.
2. **Loja e encomendas:** catálogo, carrinho e submissão de encomendas.
3. **Portal do cliente:** encomendas, documentos, perfil e suporte.
4. **Portal do funcionário:** perfil, comunicados e documentos profissionais, incluindo folhas de salário.
5. **Painel administrativo:** gestão central de toda a plataforma.

Todos os módulos partilham a mesma base de dados, autenticação e sistema de permissões.

---

## 3. Website público

### Página inicial

- Cabeçalho com logótipo ABRUDI (versão positiva).
- Menu: Início, Empresa, Produtos, Serviços, Encomendas, Contactos.
- Seletor de idioma (português e francês).
- Acesso à conta e ao carrinho, com contador de itens.
- Campo de pesquisa de produtos.
- Banner principal com imagem de construção e mensagem institucional.
- Botões de ação: "Ver catálogo" e "Fale connosco".
- Categorias de produtos.
- Produtos em destaque, apenas quando configurados no painel.
- Benefícios da empresa, apenas quando confirmados pela empresa (por exemplo, "Entrega rápida", "Suporte dedicado").
- Apresentação da ABRUDI.
- Testemunhos de clientes, apenas quando reais e autorizados.
- Chamada para encomendar.
- Rodapé com contactos, morada, redes sociais e ligações úteis (versão negativa do logótipo).

### Página Empresa

- História, apresentação, missão e valores.
- Fotografias da empresa, instalações ou projetos, quando fornecidas.
- Informações de contacto.

### Página Serviços

- Lista dos serviços efetivamente prestados pela ABRUDI.
- Descrição de cada serviço e formulário de pedido de informação.

### Página Contactos

- Morada, telefone, email e horário, depois de fornecidos pela empresa.
- Formulário de contacto com validação e mensagem de confirmação.
- Mapa apenas quando a morada oficial estiver confirmada.

---

## 4. Catálogo de produtos

Criar um catálogo organizado por categorias. Exemplos iniciais, a confirmar pela empresa:

- Cimento e argamassas.
- Tijolos e blocos.
- Tintas e vernizes.
- Ferramentas.
- Canalização.
- Material elétrico.
- Revestimentos e acabamentos.
- Outras categorias configuráveis pelo administrador.

Cada produto deve permitir:

- Nome e descrição.
- Fotografias (com texto alternativo).
- Categoria.
- Referência ou SKU, único.
- Preço e moeda configuráveis.
- Unidade de venda (unidade, saco, caixa, metro, etc.).
- Disponibilidade e stock, se a empresa utilizar controlo de stock.
- Estado ativo ou inativo.
- Informação sobre entrega ou recolha, quando aplicável.

Incluir pesquisa, filtros por categoria e preço, ordenação e paginação. Não inventar preços, stock ou características dos produtos.

---

## 5. Carrinho e sistema de encomendas

Permitir ao cliente:

- Adicionar produtos ao carrinho.
- Alterar quantidades e remover produtos.
- Consultar subtotal e custos adicionais, quando configurados.
- Escolher entrega ou recolha, se estes métodos forem disponibilizados pela empresa.
- Introduzir os dados necessários para a encomenda.
- Rever e confirmar o pedido.
- Receber uma confirmação por email.

Estados de encomenda configuráveis:

- Pendente.
- Confirmada.
- Em preparação.
- Pronta para recolha.
- Enviada.
- Entregue.
- Cancelada.

Regras:

- O cliente consulta o estado e o histórico das suas encomendas.
- O administrador e os colaboradores autorizados atualizam os estados.
- Cada mudança de estado fica registada no histórico, com data, utilizador e estado anterior.
- O número da encomenda é sequencial e único (formato a definir, por exemplo ENQ-AAAA-NNNN).

**Pagamentos:** não ativar pagamentos online sem decisão expressa da empresa e sem configuração de um prestador de pagamentos. Se o pagamento for presencial ou por transferência, apresentar apenas os métodos confirmados pela empresa.

---

## 6. Portal do cliente

Área privada com:

- Registo, início de sessão e recuperação de palavra-passe.
- Resumo da conta.
- Dados pessoais e moradas.
- Minhas encomendas e respetivos estados.
- Detalhe de cada encomenda.
- Documentos disponibilizados pela empresa.
- Favoritos, se aplicável.
- Mensagens, pedidos de suporte e notificações.
- Opção segura para terminar sessão.

O cliente só pode consultar e alterar os seus próprios dados, e consultar as suas próprias encomendas e documentos.

---

## 7. Portal do funcionário

Área privada e simples, com:

- Resumo pessoal.
- Perfil e dados autorizados para consulta ou atualização.
- Documentos profissionais.
- Folhas de salário e recibos de vencimento.
- Comunicados internos.
- Notificações.
- Pedidos de suporte ou contacto com os serviços administrativos.
- Calendário de faltas e presenças.

### Calendário de faltas

O funcionário pode ver um calendário mensal com os seus dias de presença e de falta:

- Cada dia mostra o estado: presente, falta justificada, falta injustificada, férias, baixa médica, feriado ou sem registo. Os tipos de falta são configuráveis pelo administrador e a confirmar pela empresa.
- Navegação entre meses e resumo do mês, com o número de dias por tipo.
- Ao tocar ou clicar num dia, o funcionário vê a data, o tipo e, quando existir, a justificação registada.
- O estado nunca é indicado apenas por cor. Cada dia tem também um texto.
- Em telemóvel, o calendário tem uma alternativa em lista com a mesma informação.
- O calendário só mostra os registos do próprio funcionário.
- Sem registos no mês, mostrar um estado vazio informativo.

### Folhas de salário

O utilizador autorizado de Recursos Humanos deve poder:

- Carregar um recibo em PDF.
- Selecionar o funcionário destinatário.
- Indicar o período a que o documento corresponde.
- Publicar o documento na conta privada do funcionário.
- Enviar uma notificação por email.
- Consultar o histórico de disponibilização e de envio.

O funcionário pode consultar e descarregar apenas os seus próprios recibos.

**Faltas na folha de pagamento:** cada folha de pagamento apresenta o quadro de faltas do período (datas, tipo de falta e número de dias), com o mesmo registo que alimenta o calendário. O quadro fica guardado com a folha, para que o que o funcionário viu na publicação não mude depois, salvo correção registada no histórico. Os descontos por falta são indicados pelo RH na folha. A plataforma não calcula descontos sem regras confirmadas pela empresa.

**Confidencialidade:** nunca expor recibos ou documentos de pessoal em páginas públicas ou em links permanentes acessíveis sem autenticação. Usar armazenamento privado e autorizações verificadas no servidor. Os links de descarregamento devem ser temporários.

---

## 8. Painel de administração

Painel profissional com navegação lateral e dashboard principal. Versão recolhível para tablet e telemóvel.

### Dashboard

Apresentar indicadores reais obtidos da base de dados:

- Total de encomendas.
- Encomendas pendentes.
- Clientes registados.
- Funcionários ativos.
- Produtos ativos.
- Alertas de stock, se o stock estiver ativo.
- Vendas ou volume de encomendas, conforme os dados disponíveis.
- Atividade recente.

Incluir gráficos com filtros de período, sem criar números fictícios. Se não existirem dados, mostrar um estado vazio informativo.

### Módulos administrativos

- **Produtos:** criar, editar, arquivar e gerir fotografias.
- **Categorias:** criar, editar, ordenar e desativar.
- **Encomendas:** consultar, filtrar, abrir detalhes e atualizar estados.
- **Clientes:** consultar e gerir contas dentro das permissões autorizadas.
- **Funcionários:** criar contas, atualizar dados e gerir estado de acesso.
- **Documentos:** carregar, classificar e atribuir documentos.
- **Folhas de salário:** carregar e disponibilizar documentos individualmente.
- **Presenças e faltas:** registar faltas por funcionário e dia, individualmente ou em lote, com tipo, justificação e anexo privado (por exemplo, atestado médico). Cada alteração fica no registo de auditoria.
- **Conteúdos do website:** gerir textos, banners, imagens e informações públicas.
- **Mensagens e contactos:** consultar e responder a pedidos.
- **Relatórios:** exportar informação autorizada (CSV e PDF).
- **Utilizadores e permissões:** gerir perfis de acesso.
- **Configurações:** idioma, moeda, contactos, email, logótipo e parâmetros da empresa.
- **Registo de auditoria:** consultar ações administrativas importantes.

Incluir confirmação antes de ações destrutivas, mensagens claras de sucesso e erro, e registo de quem efetuou alterações relevantes.

---

## 9. Perfis e permissões

Controlo de acesso baseado em funções (RBAC):

| Perfil | Permissões principais |
|---|---|
| Administrador | Acesso global e configuração da plataforma |
| Gestor | Produtos, categorias, encomendas e clientes, conforme autorização |
| Armazém | Produtos, stock e preparação de encomendas, se aplicável |
| Recursos Humanos | Funcionários, documentos de pessoal e registo de faltas autorizados |
| Funcionário | Perfil, documentos e calendário de faltas próprios |
| Cliente | Perfil, encomendas e documentos próprios |

Regras:

- Aplicar as permissões no backend e na base de dados (políticas RLS no Supabase), não apenas escondendo opções na interface.
- Negar por defeito qualquer acesso não autorizado.
- Testar cada perfil com um utilizador real de teste, incluindo tentativas de acesso a dados de outros utilizadores.

---

## 10. Emails e notificações

Integrar um serviço de email transacional, como Resend, depois de a empresa configurar o domínio e as credenciais.

Modelos de email:

- Confirmação de registo.
- Recuperação de palavra-passe.
- Confirmação de encomenda.
- Alteração do estado de encomenda.
- Resposta a pedidos de contacto.
- Notificação de novo documento.
- Notificação de disponibilização de recibo de salário.
- Comunicados internos.

Regras:

- Não considerar um email entregue apenas porque o pedido foi enviado ao fornecedor. Guardar o estado técnico disponível (aceite, entregue, rejeitado, falhado, quando suportado) e permitir consultar o histórico.
- Para documentos confidenciais, notificar o funcionário de que existe um documento disponível no portal seguro.
- Não anexar automaticamente recibos de salário a emails sem aprovação explícita da empresa e avaliação de segurança.
- Os modelos de email devem usar o logótipo na versão positiva, conforme `LOGO-GUIDELINES.md`.

---

## 11. Segurança, privacidade e RGPD

Implementar:

- HTTPS em todo o website.
- Autenticação segura e recuperação de palavra-passe.
- Gestão de sessões, com expiração e terminação segura.
- Permissões verificadas no servidor.
- Políticas de acesso à base de dados (RLS).
- Armazenamento privado para documentos, com buckets não públicos.
- Links temporários e autorizados para descarregamentos.
- Validação de ficheiros (tipo MIME e extensão) e limites de tamanho.
- Proteção contra ataques comuns (XSS, CSRF, injeção SQL), com validação de entradas.
- Limitação de tentativas de autenticação.
- Registo de ações administrativas e de acessos a documentos sensíveis.
- Backups automáticos e plano de recuperação testado.
- Política de retenção e eliminação de dados.
- Mecanismos para responder a pedidos de acesso, correção e eliminação, conforme aplicável.

Tratar dados pessoais e documentos salariais como informação confidencial. Os dados de faltas e os atestados médicos são dados de saúde e têm proteção reforçada: acesso apenas ao RH autorizado e ao próprio funcionário, anexos em armazenamento privado e links temporários.

A conformidade com a legislação de proteção de dados aplicável (de Cabo Verde e, se for o caso, o RGPD) deve ser validada com a empresa e os seus responsáveis.

---

## 12. Responsividade total — Mobile First

A plataforma deve funcionar integralmente em:

- Smartphones iPhone e Android.
- Tablets.
- Portáteis.
- Computadores de secretária.

Criar a interface primeiro para ecrãs pequenos e depois adaptar para ecrãs maiores.

### Requisitos móveis

- Menu móvel simples e funcional.
- Botões com área de toque mínima de 44×44 px.
- Formulários adaptados, com tipos de teclado corretos (email, telefone, número).
- Catálogo com grelha responsiva.
- Carrinho utilizável no telemóvel.
- Painel administrativo adaptado.
- Tabelas transformadas em cartões ou listas quando necessário.
- Upload e download de documentos PDF.
- Gráficos legíveis e com alternativa textual.
- Imagens otimizadas (formatos modernos e tamanhos responsivos).
- Tipografia legível.
- Sem deslocamento horizontal indesejado.
- Todas as funcionalidades disponíveis no telemóvel.

Testar, no mínimo, larguras de 320 px, 375 px, 768 px, 1024 px e ecrãs desktop maiores.

Não criar uma versão móvel apenas decorativa: todas as ações devem funcionar.

---

## 13. Idiomas e acessibilidade

Disponibilizar inicialmente:

- Português (Portugal).
- Francês.

Regras:

- Preparar a arquitetura para adicionar outros idiomas, com textos em ficheiros de tradução e não no código.
- Não misturar idiomas na mesma página.
- Permitir escolher o idioma e manter a preferência do utilizador.
- Traduzir também emails, mensagens de erro e documentos gerados.

Acessibilidade:

- Contraste de texto mínimo de 4,5:1 (WCAG 2.1 AA).
- Navegação completa por teclado, com indicador de foco visível.
- Etiquetas em todos os campos de formulário.
- Textos alternativos em todas as imagens informativas.
- Mensagens de erro compreensíveis, indicando o campo e a correção.

---

## 14. Tecnologias e arquitetura

- **Frontend:** Next.js e TypeScript.
- **Estilos:** Tailwind CSS e componentes reutilizáveis.
- **Backend:** rotas e API seguras do Next.js, ou serviços backend equivalentes.
- **Base de dados:** PostgreSQL através do Supabase.
- **Autenticação:** Supabase Auth.
- **Ficheiros:** Supabase Storage em buckets privados e políticas de acesso.
- **Email:** Resend.
- **Alojamento:** ambiente compatível com Next.js e com as necessidades de segurança e desempenho da empresa.
- **Repositório:** controlo de versões com Git, com ramos principal e de desenvolvimento.

Manter segredos e chaves privadas apenas no servidor e em variáveis de ambiente. Nunca colocar chaves secretas no código frontend. Fornecer um ficheiro `.env.example` sem valores reais.

### Estrutura de dados

Tabelas relacionadas previstas:

- `profiles`: utilizadores e perfis, ligados a `auth.users`.
- `roles` e `permissions`: funções e permissões.
- `customers`: clientes.
- `employees`: funcionários.
- `categories` e `products`: categorias e produtos.
- `orders` e `order_items`: encomendas e linhas de encomenda.
- `order_status_history`: histórico de estados.
- `addresses`: moradas.
- `documents`: documentos gerais.
- `payslips`: recibos de salário.
- `attendance_records`: registos de presença e faltas por funcionário e dia, com tipo, justificação e anexo opcional.
- `absence_types`: tipos de falta configuráveis.
- `notifications`: notificações.
- `messages`: mensagens e pedidos de contacto.
- `audit_logs`: registos de auditoria.
- `site_settings` e `site_content`: configurações e conteúdos do website.

Definir chaves primárias, chaves estrangeiras, índices, validações e políticas de segurança (RLS) antes de implementar os módulos.

---

## 15. Qualidade, testes e entrega

Não entregar apenas um protótipo visual. Desenvolver funcionalidades reais ligadas à base de dados.

Testes obrigatórios:

- Registo, início de sessão e recuperação de acesso.
- Permissões de cada perfil, incluindo acessos negados.
- Criação e edição de produtos.
- Pesquisa e filtros.
- Carrinho e submissão de encomendas.
- Alteração de estados.
- Portal do cliente.
- Portal do funcionário.
- Upload e download de documentos.
- Isolamento dos recibos de salário.
- Calendário de faltas: o funcionário vê só as suas faltas, o RH regista e corrige, e as faltas aparecem na folha de pagamento.
- Envio e histórico de emails.
- Painel administrativo.
- Navegação em dispositivos móveis.
- Acessibilidade e desempenho.

Criar dados de demonstração claramente identificados (por exemplo, com o prefixo "DEMO"), sem os confundir com dados reais da empresa.

Entregar:

- Código-fonte organizado e documentado.
- Base de dados e migrações versionadas.
- Ficheiro de exemplo de variáveis de ambiente, sem segredos.
- Instruções de instalação e publicação.
- Documentação dos perfis e permissões.
- Guia de utilização para administradores.
- Testes automatizados para os fluxos críticos.

---

## 16. Plano de desenvolvimento

Trabalhar por etapas e validar cada uma antes de avançar:

1. Analisar os desenhos, o logótipo e a identidade visual da ABRUDI.
2. Apresentar arquitetura e modelo da base de dados.
3. Criar o sistema visual e componentes responsivos.
4. Desenvolver website público e catálogo.
5. Desenvolver carrinho e encomendas.
6. Desenvolver portal do cliente.
7. Desenvolver portal do funcionário, incluindo o calendário de faltas.
8. Desenvolver painel administrativo.
9. Integrar emails, notificações e armazenamento seguro.
10. Implementar permissões, auditoria e proteção de dados.
11. Testar todos os fluxos em desktop e telemóvel.
12. Preparar documentação e publicação.

---

## 17. Dados a fornecer pela ABRUDI

Antes de inventar qualquer informação da empresa — morada, telefone, email, preços, stock, horários, métodos de pagamento ou serviços — utilizar campos de configuração ou pedir os dados à ABRUDI.

Pendentes:

1. Morada oficial, telefone, email e horário de atendimento.
2. Lista de serviços efetivamente prestados.
3. Catálogo inicial de produtos, com preços e unidades de venda.
4. Confirmação de controlo de stock (sim ou não).
5. Métodos de pagamento e de entrega aceites.
6. Redes sociais e links úteis.
7. Testemunhos reais e autorizados, se existirem.
8. Logótipo em SVG e cores oficiais (ver `LOGO-GUIDELINES.md`, secção 8).
9. Domínio para o website e para o envio de emails.
10. Responsável pelo RGPD e pela política de retenção de dados.
11. Idiomas necessários além de português e francês, se existirem.
12. Tipos de falta ou ausência (justificada, injustificada, férias, baixa médica, outras) e regras de desconto no salário, de acordo com a legislação laboral de Cabo Verde e o contrato de trabalho.
13. Se a folha de pagamento é gerada pela plataforma ou carregada em PDF pelo RH. O quadro de faltas aparece nas duas opções, mas o formato depende desta decisão.
14. Feriados e dias de trabalho, para o calendário distinguir dias úteis de feriados.

---

**Resultado esperado:** uma plataforma digital única, profissional, rápida, segura e totalmente responsiva, que represente a identidade da ABRUDI e permita gerir a atividade comercial e os serviços internos num só sistema.
