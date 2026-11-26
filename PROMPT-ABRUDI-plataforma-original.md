# PROMPT COMPLETO --- PLATAFORMA DIGITAL ABRUDI

## Materiais de Construção

> **Objetivo:** desenvolver uma plataforma empresarial completa para a
> ABRUDI -- Materiais de Construção, com website público, catálogo e
> encomendas online, portal de clientes, portal de funcionários e painel
> de administração. A plataforma deve ser totalmente funcional, segura,
> bilingue e adaptável a telemóveis, tablets e computadores.

------------------------------------------------------------------------

## 1. Identidade visual e referências

Utilizar o logótipo original da **ABRUDI -- Materiais de Construção**
fornecido nos ficheiros do projeto.

### Direção visual

-   Manter a identidade verde e branca da marca.
-   Utilizar verde-escuro para navegação, cabeçalhos e áreas
    institucionais.
-   Utilizar verde vivo para botões principais, ações e estados
    positivos.
-   Utilizar branco e cinzentos muito claros como fundos.
-   Tipografia moderna, legível e profissional.
-   Cartões com cantos discretamente arredondados, sombras suaves e
    espaçamento consistente.
-   Ícones simples e coerentes.
-   Evitar excesso de efeitos, cores ou elementos decorativos.

### Referências visuais fornecidas

Consultar os desenhos incluídos no pacote de referências: 1. Website
principal da ABRUDI. 2. Painel de administração. 3. Painel do cliente.
4. Painel do funcionário. 5. Versão móvel.

Os desenhos são referências de estrutura e estilo. Não copiar erros de
texto, dados fictícios, preços ou indicadores que apareçam nas imagens.
Utilizar dados reais apenas quando forem fornecidos pela empresa; caso
contrário, apresentar dados demonstrativos claramente identificados como
demonstração.

------------------------------------------------------------------------

## 2. Estrutura geral da plataforma

Criar cinco áreas integradas:

1.  **Website público:** apresentação da empresa, serviços e produtos.
2.  **Loja e encomendas:** catálogo, carrinho e submissão de encomendas.
3.  **Portal do cliente:** encomendas, documentos, perfil e suporte.
4.  **Portal do funcionário:** perfil, comunicados e documentos
    profissionais, incluindo folhas de salário.
5.  **Painel administrativo:** gestão central de toda a plataforma.

Todos os módulos devem partilhar a mesma base de dados, autenticação e
sistema de permissões.

------------------------------------------------------------------------

## 3. Website público

Criar as seguintes páginas:

### Página inicial

-   Cabeçalho com logótipo ABRUDI.
-   Menu: Início, Empresa, Produtos, Serviços, Encomendas, Contactos.
-   Seletor de idioma.
-   Acesso à conta e ao carrinho.
-   Campo de pesquisa de produtos.
-   Banner principal com imagem relacionada com construção e mensagem
    institucional.
-   Botões de ação: "Ver catálogo" e "Fale connosco".
-   Categorias de produtos.
-   Produtos em destaque.
-   Benefícios da empresa.
-   Apresentação da ABRUDI.
-   Testemunhos de clientes, apenas quando forem reais e autorizados.
-   Chamada para encomendar.
-   Rodapé com contactos, morada, redes sociais e ligações úteis.

### Página Empresa

-   História, apresentação, missão e valores.
-   Fotografias da empresa, instalações ou projetos, quando fornecidas.
-   Informações de contacto.

### Página Serviços

-   Lista dos serviços efetivamente prestados pela ABRUDI.
-   Descrição e formulário de pedido de informação.

### Página Contactos

-   Morada, telefone, email e horário, depois de fornecidos pela
    empresa.
-   Formulário de contacto com validação.
-   Mapa apenas quando a morada oficial estiver confirmada.

------------------------------------------------------------------------

## 4. Catálogo de produtos

Criar um catálogo organizado por categorias, por exemplo: - Cimento e
argamassas. - Tijolos e blocos. - Tintas e vernizes. - Ferramentas. -
Canalização. - Material elétrico. - Revestimentos e acabamentos. -
Outras categorias configuráveis pelo administrador.

Cada produto deve permitir: - Nome e descrição. - Fotografias. -
Categoria. - Referência ou SKU. - Preço e moeda configuráveis. - Unidade
de venda (unidade, saco, caixa, metro, etc.). - Disponibilidade/stock,
se a empresa utilizar controlo de stock. - Estado ativo ou inativo. -
Informação sobre entrega ou recolha, quando aplicável.

Incluir pesquisa, filtros, ordenação e paginação. Não inventar preços,
stock ou características dos produtos.

------------------------------------------------------------------------

## 5. Carrinho e sistema de encomendas

Permitir ao cliente: - Adicionar produtos ao carrinho. - Alterar
quantidades e remover produtos. - Consultar subtotal e custos
adicionais, quando configurados. - Escolher entrega ou recolha, se estes
métodos forem disponibilizados pela empresa. - Introduzir os dados
necessários para a encomenda. - Rever e confirmar o pedido. - Receber
uma confirmação por email.

Estados de encomenda configuráveis: - Pendente. - Confirmada. - Em
preparação. - Pronta para recolha. - Enviada. - Entregue. - Cancelada.

O cliente deve conseguir consultar o estado e o histórico das suas
encomendas. O administrador e os colaboradores autorizados podem
atualizar os estados.

**Pagamentos:** não ativar pagamentos online sem decisão expressa da
empresa e sem configuração de um prestador de pagamentos. Se o pagamento
for feito presencialmente ou por transferência, apresentar apenas os
métodos confirmados pela empresa.

------------------------------------------------------------------------

## 6. Portal do cliente

Criar uma área privada com: - Registo, início de sessão e recuperação de
palavra-passe. - Resumo da conta. - Dados pessoais e moradas. - Minhas
encomendas e respetivos estados. - Detalhe de cada encomenda. -
Documentos disponibilizados pela empresa. - Favoritos, se aplicável. -
Mensagens, pedidos de suporte e notificações. - Opção segura para
terminar sessão.

O cliente só pode consultar e alterar os seus próprios dados e consultar
as suas próprias encomendas e documentos.

------------------------------------------------------------------------

## 7. Portal do funcionário

Criar uma área privada e simples, com: - Resumo pessoal. - Perfil e
dados autorizados para consulta/atualização. - Documentos
profissionais. - Folhas de salário/recibos de vencimento. - Comunicados
internos. - Notificações. - Pedidos de suporte ou contacto com os
serviços administrativos.

### Folhas de salário

O utilizador autorizado de Recursos Humanos deve poder: - Carregar um
recibo em PDF. - Selecionar o funcionário destinatário. - Indicar o
período a que o documento corresponde. - Publicar o documento na conta
privada do funcionário. - Enviar uma notificação por email. - Consultar
o histórico de disponibilização e de envio.

O funcionário pode consultar e descarregar apenas os seus próprios
recibos.

**Confidencialidade:** nunca expor recibos ou documentos de pessoal em
páginas públicas ou em links permanentes acessíveis sem autenticação.
Usar armazenamento privado e autorizações verificadas no servidor.

------------------------------------------------------------------------

## 8. Painel de administração

Criar um painel profissional com navegação lateral e dashboard
principal.

### Dashboard

Apresentar indicadores reais obtidos da base de dados: - Total de
encomendas. - Encomendas pendentes. - Clientes registados. -
Funcionários ativos. - Produtos ativos. - Alertas de stock, se o stock
estiver ativo. - Vendas ou volume de encomendas, conforme os dados
disponíveis. - Atividade recente.

Incluir gráficos com filtros de período, sem criar números fictícios. Se
não existirem dados, mostrar um estado vazio informativo.

### Módulos administrativos

-   Produtos: criar, editar, arquivar e gerir fotografias.
-   Categorias: criar, editar, ordenar e desativar.
-   Encomendas: consultar, filtrar, abrir detalhes e atualizar estados.
-   Clientes: consultar e gerir contas dentro das permissões
    autorizadas.
-   Funcionários: criar contas, atualizar dados e gerir estado de
    acesso.
-   Documentos: carregar, classificar e atribuir documentos.
-   Folhas de salário: carregar e disponibilizar documentos
    individualmente.
-   Conteúdos do website: gerir textos, banners, imagens e informações
    públicas.
-   Mensagens e contactos: consultar e responder a pedidos.
-   Relatórios: exportar informação autorizada.
-   Utilizadores e permissões: gerir perfis de acesso.
-   Configurações: idioma, moeda, contactos, email e parâmetros da
    empresa.
-   Registo de auditoria: consultar ações administrativas importantes.

Incluir confirmação antes de ações destrutivas, mensagens claras de
sucesso/erro e registo de quem efetuou alterações relevantes.

------------------------------------------------------------------------

## 9. Perfis e permissões

Implementar controlo de acesso baseado em funções:

  -----------------------------------------------------------------------
  Perfil                              Permissões principais
  ----------------------------------- -----------------------------------
  Administrador                       Acesso global e configuração da
                                      plataforma

  Gestor                              Produtos, categorias, encomendas e
                                      clientes, conforme autorização

  Armazém                             Produtos, stock e preparação de
                                      encomendas, se aplicável

  Recursos Humanos                    Funcionários e documentos de
                                      pessoal autorizados

  Funcionário                         Perfil e documentos próprios

  Cliente                             Perfil, encomendas e documentos
                                      próprios
  -----------------------------------------------------------------------

Aplicar as permissões no backend e na base de dados, não apenas
escondendo opções na interface. Negar por defeito qualquer acesso não
autorizado.

------------------------------------------------------------------------

## 10. Emails e notificações

Integrar um serviço de email transacional, como Resend, depois de a
empresa configurar o domínio e as credenciais.

Criar modelos de email para: - Confirmação de registo. - Recuperação de
palavra-passe. - Confirmação de encomenda. - Alteração do estado de
encomenda. - Resposta a pedidos de contacto. - Notificação de novo
documento. - Notificação de disponibilização de recibo de salário. -
Comunicados internos.

Não considerar um email entregue apenas porque o pedido foi enviado ao
fornecedor. Guardar o estado técnico disponível (aceite, entregue,
rejeitado, falhado, quando suportado) e permitir consultar o histórico.

Para documentos confidenciais, preferir notificar o funcionário de que
existe um documento disponível no portal seguro. Não anexar
automaticamente recibos de salário a emails sem aprovação explícita da
empresa e avaliação de segurança.

------------------------------------------------------------------------

## 11. Segurança, privacidade e RGPD

Implementar: - HTTPS em todo o website. - Autenticação segura. -
Recuperação de palavra-passe. - Gestão de sessões. - Permissões
verificadas no servidor. - Políticas de acesso à base de dados. -
Armazenamento privado para documentos. - Links temporários e autorizados
para downloads. - Validação de ficheiros e limites de tamanho. -
Proteção contra ataques comuns. - Limitação de tentativas de
autenticação. - Registo de ações administrativas. - Backups e plano de
recuperação. - Política de retenção e eliminação de dados. - Mecanismos
para responder a pedidos de acesso, correção e eliminação, conforme
aplicável.

Tratar dados pessoais e documentos salariais como informação
confidencial. A conformidade com o RGPD deve ser validada com a empresa
e os seus responsáveis.

------------------------------------------------------------------------

## 12. Responsividade total --- Mobile First

A plataforma deve funcionar integralmente em: - Smartphones iPhone e
Android. - Tablets. - Portáteis. - Computadores de secretária.

Criar a interface primeiro para ecrãs pequenos e depois adaptar para
ecrãs maiores.

### Requisitos móveis

-   Menu móvel simples e funcional.
-   Botões confortáveis para toque.
-   Formulários adaptados.
-   Catálogo com grelha responsiva.
-   Carrinho utilizável no telemóvel.
-   Painel administrativo adaptado.
-   Tabelas transformadas em cartões ou listas quando necessário.
-   Upload e download de documentos PDF.
-   Gráficos legíveis e com alternativa textual.
-   Imagens otimizadas.
-   Tipografia legível.
-   Sem deslocamento horizontal indesejado.
-   Todas as funcionalidades disponíveis no telemóvel.

Testar, no mínimo, larguras de 320px, 375px, 768px, 1024px e ecrãs
desktop maiores.

Não criar uma versão móvel apenas decorativa: todas as ações devem
funcionar.

------------------------------------------------------------------------

## 13. Idiomas e acessibilidade

Disponibilizar inicialmente: - Português. - Francês.

Preparar a arquitetura para adicionar outros idiomas. Não misturar
idiomas na mesma página. Permitir escolher o idioma e manter a
preferência do utilizador.

Garantir contraste adequado, navegação por teclado, etiquetas nos
campos, textos alternativos nas imagens e mensagens de erro
compreensíveis.

------------------------------------------------------------------------

## 14. Tecnologias e arquitetura

Utilizar uma arquitetura moderna, organizada e fácil de manter:

-   **Frontend:** Next.js e TypeScript.
-   **Estilos:** Tailwind CSS e componentes reutilizáveis.
-   **Backend:** rotas/API seguras do Next.js ou serviços backend
    equivalentes.
-   **Base de dados:** PostgreSQL através do Supabase.
-   **Autenticação:** Supabase Auth.
-   **Ficheiros:** Supabase Storage em buckets privados e políticas de
    acesso.
-   **Email:** Resend.
-   **Alojamento:** ambiente compatível com Next.js e com as
    necessidades de segurança e desempenho da empresa.

Manter segredos e chaves privadas apenas no servidor e em variáveis de
ambiente. Nunca colocar chaves secretas no código frontend.

### Estrutura de dados

Planear tabelas relacionadas para: - Utilizadores e perfis. - Funções e
permissões. - Clientes. - Funcionários. - Produtos e categorias. -
Encomendas e linhas de encomenda. - Moradas. - Documentos. - Recibos de
salário. - Notificações. - Mensagens/contactos. - Registos de
auditoria. - Configurações e conteúdos do website.

Definir chaves, relações, índices, validações e políticas de segurança
antes de implementar os módulos.

------------------------------------------------------------------------

## 15. Qualidade, testes e entrega

Não entregar apenas um protótipo visual. Desenvolver funcionalidades
reais ligadas à base de dados.

Testar: - Registo, login e recuperação de acesso. - Permissões de cada
perfil. - Criação e edição de produtos. - Pesquisa e filtros. - Carrinho
e submissão de encomendas. - Alteração de estados. - Portal do
cliente. - Portal do funcionário. - Upload e download de documentos. -
Isolamento dos recibos de salário. - Envio e histórico de emails. -
Painel administrativo. - Navegação em dispositivos móveis. -
Acessibilidade e desempenho.

Criar dados de demonstração claramente identificados, sem os confundir
com dados reais da empresa.

Entregar: - Código-fonte organizado. - Base de dados e migrações. -
Ficheiro de exemplo de variáveis de ambiente, sem segredos. - Instruções
de instalação e publicação. - Documentação dos perfis e permissões. -
Guia de utilização para administradores. - Testes automatizados para os
fluxos críticos.

------------------------------------------------------------------------

## 16. Plano de desenvolvimento

Trabalhar por etapas e validar cada uma antes de avançar:

1.  Analisar os desenhos e a identidade visual da ABRUDI.
2.  Apresentar arquitetura e modelo da base de dados.
3.  Criar o sistema visual e componentes responsivos.
4.  Desenvolver website público e catálogo.
5.  Desenvolver carrinho e encomendas.
6.  Desenvolver portal do cliente.
7.  Desenvolver portal do funcionário.
8.  Desenvolver painel administrativo.
9.  Integrar emails, notificações e armazenamento seguro.
10. Implementar permissões, auditoria e proteção de dados.
11. Testar todos os fluxos em desktop e telemóvel.
12. Preparar documentação e publicação.

Antes de inventar qualquer informação da empresa --- como morada,
telefone, email, preços, stock, horários, métodos de pagamento ou
serviços --- utilizar campos de configuração ou pedir os dados à ABRUDI.

**Resultado esperado:** uma plataforma digital única, profissional,
rápida, segura e totalmente responsiva, que represente a identidade da
ABRUDI e permita gerir a atividade comercial e os serviços internos num
só sistema.
