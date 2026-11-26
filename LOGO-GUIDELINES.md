# Indicações de uso do logótipo — ABRUDI Materiais de Construção

Este documento define como o logótipo ABRUDI deve ser aplicado na plataforma digital e em materiais impressos. Os valores de cor foram extraídos dos desenhos de referência (`assets/`) e devem ser confirmados pela empresa antes de publicação.

## 1. Logótipo

O logótipo é composto por três elementos fixos:

- **Símbolo:** forma geométrica de casa em dois planos (um bloco vertical e uma cobertura inclinada).
- **Palavra "ABRUDI":** em maiúsculas, tipografia geométrica, peso bold.
- **Descritor "MATERIAIS DE CONSTRUÇÃO":** por baixo da palavra, em maiúsculas, peso semibold.

O símbolo e a palavra formam uma unidade. Não os separar nem usar um sem o outro, exceto no caso do símbolo isolado (ver secção 5).

## 2. Versões aprovadas

| Versão | Quando usar | Aspeto |
|---|---|---|
| **Positiva** | Fundos brancos ou cinzentos muito claros (site, cabeçalhos, documentos) | Logótipo verde sobre branco |
| **Negativa** | Fundos verde-escuros ou verde vivo (rodapés, banners, painel lateral) | Logótipo branco sobre verde |
| **Monocromática** | Impressão a uma cor, carimbos, gravação | Logótipo em preto ou branco, sem gradientes |

Escolher sempre a versão com maior contraste com o fundo. Nunca usar a versão positiva sobre verde escuro, nem a negativa sobre fundos claros.

## 3. Cores da marca

Valores extraídos dos desenhos de referência:

| Função | Nome | HEX | Uso |
|---|---|---|---|
| Verde principal | Verde ABRUDI | `#208045` | Cor do logótipo original e fundos de destaque |
| Verde vivo | Verde ação | `#139F48` | Botões principais, estados positivos, acentos |
| Verde institucional | Verde escuro | `#01532D` | Navegação, cabeçalhos, áreas institucionais |
| Verde profundo | Verde rodapé | `#013720` | Rodapés e fundos de contraste máximo |
| Branco | Branco | `#FEFEFE` | Logótipo negativo, texto sobre verde |
| Fundo claro | Cinzento claro | definir | Fundos de páginas e cartões |

Regras:

- O texto sobre verde deve ser sempre branco. O texto sobre branco deve ser verde-escuro ou cinzento escuro.
- Para componentes de interface, o contraste mínimo de texto é 4,5:1 (WCAG AA). Verificar cada combinação antes de aprovar um componente.
- Os valores acima são uma primeira aproximação. A empresa deve confirmar o código oficial da cor em HEX, RGB e CMYK, e disponibilizar a paleta definitiva.

## 4. Área de proteção e tamanhos

- **Área de proteção:** manter em redor do logótipo um espaço livre igual à altura da letra "A" de "ABRUDI", em todos os lados. Nenhum outro elemento gráfico ou texto pode entrar nessa área.
- **Tamanho mínimo digital:** 120 px de largura para o logótipo completo. Abaixo disso, usar apenas o símbolo.
- **Tamanho mínimo impresso:** 30 mm de largura para o logótipo completo. Abaixo disso, usar apenas o símbolo.
- **Símbolo isolado:** permitido como favicon, ícone de aplicação, marca-d'água ou ícone de rede social, com tamanho mínimo de 32 px.

## 5. Ficheiros a disponibilizar

Para a implementação, a ABRUDI deve fornecer:

- Logótipo em **SVG vetorial** nas três versões (positiva, negativa, monocromática), com fundo transparente.
- Logótipo em **PNG com fundo transparente** para uso em email e documentos, com resolução mínima de 2000 px de largura.
- Símbolo isolado em SVG.
- Favicon (32×32 e 180×180 px) e ícone da aplicação.

O ficheiro atual `assets/logo/logo-original-fundo-verde.png` já tem o fundo verde incorporado e não serve para aplicação direta. Deve ser usado apenas como referência.

## 6. Usos proibidos

- Distorcer, esticar ou comprimir o logótipo.
- Rodar, inclinar ou alterar a orientação.
- Mudar as cores do logótipo ou aplicar gradientes, sombras, contornos ou efeitos.
- Substituir a tipografia da palavra "ABRUDI" por outra fonte.
- Recriar o símbolo ou usar uma versão aproximada.
- Colocar o logótipo sobre imagens sem área de contraste suficiente.
- Usar o logótipo sobre fundos verde-vivo com texto verde.
- Alterar a proporção entre símbolo e palavra.

## 7. Aplicação na plataforma

- **Cabeçalho do website:** versão positiva, na altura definida pela área de proteção.
- **Rodapé:** versão negativa sobre verde profundo.
- **Painel de administração:** versão negativa na barra lateral; símbolo isolado quando a barra estiver recolhida.
- **Portais do cliente e do funcionário:** mesmas regras do painel.
- **Emails:** versão positiva em PNG com fundo transparente, ou no cabeçalho em cor sólida, com texto alternativo "ABRUDI – Materiais de Construção".
- **Documentos gerados (faturas, recibos, relatórios):** versão monocromática ou positiva, conforme o suporte.
- **Página de carregamento e erros:** símbolo isolado.
- **Textos alternativos:** o logótipo deve ter sempre `alt="ABRUDI – Materiais de Construção"`. Se o símbolo estiver sozinho, o `alt` deve ser igual, a menos que seja decorativo.

## 8. Questões a confirmar com a empresa

1. Código oficial das cores (HEX, RGB, CMYK).
2. Ficheiros vetoriais do logótipo nas três versões.
3. Confirmação das medidas de área de proteção e tamanho mínimo.
4. Existe manual de marca já aprovado? Se existir, este documento deve ser substituído por ele.
