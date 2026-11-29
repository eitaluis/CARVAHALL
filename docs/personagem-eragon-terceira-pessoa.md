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
- **Detalhe atualmente carregado:** `low` em desktop e mobile, otimizado para abrir sem bloquear a entrada. As versões `medium` e `high` permanecem versionadas no repositório; elevar a qualidade será uma etapa posterior após aprovação visual e teste de desempenho.
- **Licença do código Ara:** MIT. Os dados MakeHuman usados para os personagens são CC0; os movimentos são creditados ao CMU Graphics Lab. Os respectivos créditos devem ser mantidos ao redistribuir a biblioteca ou os dados.
- **Carregamento:** o Ara gera os GLBs em CI a partir do arquivo de parâmetros; o jogo carrega o GLB local com GLTFLoader e MeshoptDecoder. Se o GLB ou as dependências de Three.js falharem, a cena registra o erro, mantém o painel inicial visível e permite tentar novamente. Não cria nem exibe um boneco procedural como se fosse Eragon.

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


## 6. Pesquisa de aparência — aprovação pendente (29/11/2026)

A análise está limitada ao **Eragon do primeiro romance**. A idade de 15 anos é confirmada pela apresentação oficial da editora. A documentação-base do projeto registra que o romance não fixa um modelo visual preciso de rosto, cor dos olhos ou cabelo; esses aspectos continuam sendo interpretações, não cânone obrigatório.

### Referência visual publicada

- A edição ilustrada de 20 anos de *Eragon* apresenta pinturas novas de Sidharth Chaturvedi, encomendadas para a edição publicada pela Knopf/Penguin Random House.
- A página do próprio ilustrador identifica a seleção como arte da edição ilustrada, cliente Penguin Random House, feita em óleo e tinta. A imagem intitulada **First Flight** é uma referência útil para a leitura jovem do personagem, cabelo escuro irregular, túnica azul e equipamento de viagem.
- Essa arte deve ser tratada como **interpretação visual oficial/licenciada da edição ilustrada**, não como prova de que todas as cores e detalhes são descritos pelo romance.

### Parâmetros Ara atuais (sem alteração nesta etapa)

- Idade: 15 anos (age: 0.2767857142857143 na escala Ara).
- Corpo: muscle 0.44, weight 0.42, height 0.50, proportions 0.53; altura medida na exportação atual: aproximadamente 1,50 m.
- Cabelo: short02, tom #493329 (castanho escuro); olhos: brown; barba: none; expressão: neutral.
- Roupa: túnica long_tunic azul acinzentada (#40536b), calças trousers castanhas (#514332), botas combat_boots, cinto e arm_wraps.
- Rig: game, facial bones ativos, pose A; clipes idle, walk, run e jump.
- O GLB low é a versão de entrada atual; medium e high continuam disponíveis como variantes de qualidade.

### Leitura da captura atual

- O modelo já é um humano Ara rigado, não um boneco substituto.
- Na captura isolada atual, o cabelo parece bastante rente e regular; vale comparar uma opção um pouco mais irregular/volumosa com o atual.
- A túnica ocupa boa parte da coxa e a manga/amarração dos antebraços chama atenção; vale avaliar a silhueta de frente, perfil e costas antes de decidir comprimento, volume e textura.
- O rosto na captura de corpo inteiro ainda está pequeno para aprovar olhos, sobrancelhas, nariz, mandíbula e expressão. A aprovação precisa de vistas aproximadas e em três ângulos.

### Direção proposta para a próxima aprovação

1. Preservar 15 anos, aparência juvenil, corpo esguio de jovem criado numa fazenda e ausência de barba.
2. Comparar o short02 atual com duas opções MakeHuman de cabelo curto mais irregular, sem assumir uma cor ou corte como cânone textual.
3. Manter a paleta azul/terrosa da arte ilustrada como referência de interpretação; testar uma túnica com leitura mais clara de peça de viagem, calças e botas visíveis e amarrações menos dominantes.
4. Avaliar o rosto em close e de frente/perfil/costas antes de alterar sliders faciais ou proporções.
5. Só alterar eragon.params.json e regenerar os GLBs depois da aprovação visual do usuário.

**Estado:** pesquisa de referência registrada; parâmetros e GLBs do personagem não foram modificados nesta etapa.
