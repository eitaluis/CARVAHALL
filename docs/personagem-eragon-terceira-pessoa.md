# Eragon jogável — personagem e câmera em terceira pessoa

**Projeto:** CARVAHALL — Palancar Valley  
**Build:** 20261128-12  
**Escopo desta fase:** Eragon como personagem jogável e câmera em terceira pessoa. Saphira, sela, montagem e voo permanecem fora desta entrega.

## 1. Fonte e procedência

### [LIVRO: ERAGON]
- Eragon tem quinze anos no início do primeiro romance.
- Ele é apresentado como um jovem criado na fazenda de Garrow, no vale Palancar.
- O primeiro livro não fixa com precisão um modelo de rosto, cor de olhos ou corte/cor de cabelo que permita tratar esses detalhes como fato visual obrigatório.

### [INTERPRETAÇÃO]
- A aparência gerada usa silhueta juvenil, cabelo castanho curto e desalinhado, olhos castanhos e roupas simples de viagem.
- A roupa usa uma túnica azul-acinzentada, calças em tom de couro escuro e botas, com cinto e braçadeiras simples de tecido. A roupa é uma interpretação de fantasia rural, com uma paleta azul e terrosa; não é uma transcrição literal de um traje descrito em detalhe pelo romance.
- Cor de cabelo, olhos, forma do rosto, proporções específicas e paleta da roupa são parâmetros artísticos reversíveis e devem ser avaliados pelo usuário.

## 2. Modelo e licenças

- **Gerador:** Ara 3D Gen 0.20.0, pacote `ara3d`, carregado no navegador por import map.
- **Compatibilidade:** Three.js 0.160.0 ou superior; esta cena mantém Three.js 0.160.0.
- **Rig:** `game`, com hierarquia de ossos apropriada para personagem jogável.
- **Animações carregadas:** `idle`, `walk`, `run`, `jump`; não carregar o conjunto completo de 261 clipes.
- **Detalhe:** `high` em desktop e `medium` em telas de até 720 px, para priorizar o rosto e a anatomia no computador sem impor o maior custo no celular.
- **Licença do código Ara:** MIT. Os dados MakeHuman usados para os personagens são CC0; os movimentos são creditados ao CMU Graphics Lab. Os respectivos créditos devem ser mantidos ao redistribuir a biblioteca ou os dados.
- **Falha de carregamento:** se o CDN ou o gerador falhar, a cena registra o erro, mantém o painel inicial visível e permite tentar novamente. Não cria nem exibe um boneco procedural como se fosse Eragon.

## 3. Câmera e movimento

- Terceira pessoa é o modo padrão.
- O mouse controla a órbita; a roda ajusta a distância.
- `V` alterna temporariamente para primeira pessoa.
- O movimento é calculado em relação ao azimute da câmera; Eragon gira gradualmente para a direção de deslocamento.
- A animação de locomoção recebe a velocidade do controlador, sem root motion, para não duplicar o deslocamento.
- O salto usa o clipe de salto e a física vertical já existente.
- A câmera segue com amortecimento e encurta seu braço ao detectar paredes de edifícios, troncos da floresta ou terreno.
- Colisões do personagem com construções, rio e limites do vale continuam integradas ao controlador atual.
- Os atalhos de localidade, minimapa e mercado de inverno permanecem ativos.

## 4. Validação e aceite

A validação automática deve confirmar:
1. nove módulos carregados;
2. renderização WebGL com geometria;
3. carregamento efetivo do modelo Ara, sem fallback;
4. idade de 15 anos na especificação, altura humana, malhas e triângulos reais;
5. alternância de câmera por `V`;
6. dados de colisão dos troncos da floresta disponíveis para a câmera;
7. nenhum erro fatal de execução;
8. alternância da feira e capturas existentes da vila, interiores e catarata.

A inspeção visual do usuário ainda é necessária para aprovar o rosto, cabelo, roupa, proporções, distância da câmera e resposta das animações. A fase de Saphira só começa depois dessa aprovação.

## 5. Referências técnicas
- Ara 3D Gen — documentação da biblioteca Three.js: https://ara3dgen.com/docs/library/
- Ara 3D Gen — animações e locomoção: https://ara3dgen.com/docs/animations/
- Ara 3D Gen — termos e licenças: https://ara3dgen.com/terms/
- Repositório do gerador: https://github.com/olatunde85/3d-gen

## Correção do personagem — 20261128-12
- Removido o preset inexistente `Teen` da entrada do gerador; a chamada agora usa uma especificação `ara-character` sem preset.
- Corrigidos os IDs e padrões de tecido: `long_tunic` e `trousers` usam `solid`; `belt` usa `leather`; `arm_wraps` usa `solid`.
- Corrigida a idade do personagem para 15 anos, conforme a apresentação oficial da editora para o primeiro livro.
- Removido o fallback procedural que produzia um boneco simplificado. Falhas agora permanecem visíveis e permitem nova tentativa.
- Teste passa a conferir idade, existência de malhas e quantidade de triângulos do modelo gerado.

## Atualização de colisão da câmera — 20261128-12
- Os pontos centrais dos troncos são registrados quando a floresta é instanciada.
- A câmera testa seu percurso contra os troncos, além de edifícios e superfície do terreno.
- Os testes verificam que os dados de colisão foram criados; a validação visual de aproximação e contorno continua pendente.
