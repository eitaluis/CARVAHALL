# Eragon jogável — personagem e câmera em terceira pessoa

**Projeto:** CARVAHALL — Palancar Valley  
**Build:** 20261128-11  
**Escopo desta fase:** Eragon como personagem jogável e câmera em terceira pessoa. Saphira, sela, montagem e voo permanecem fora desta entrega.

## 1. Fonte e procedência

### [LIVRO: ERAGON]
- Eragon tem dezesseis anos no início do primeiro romance.
- Ele é apresentado como um jovem criado na fazenda de Garrow, no vale Palancar.
- O primeiro livro não fixa com precisão um modelo de rosto, cor de olhos ou corte/cor de cabelo que permita tratar esses detalhes como fato visual obrigatório.

### [INTERPRETAÇÃO]
- A aparência gerada usa silhueta juvenil, cabelo castanho curto, olhos castanhos e roupas simples de viagem.
- A roupa usa túnica de linho em tom terroso, calças e botas, com cinto e proteções simples nos antebraços. É uma composição funcional, não uma transcrição literal de um traje descrito em detalhe pelo romance.
- Cor de cabelo, olhos, forma do rosto, proporções específicas e paleta da roupa são parâmetros artísticos reversíveis e devem ser avaliados pelo usuário.

## 2. Modelo e licenças

- **Gerador:** Ara 3D Gen 0.20.0, pacote `ara3d`, carregado no navegador por import map.
- **Compatibilidade:** Three.js 0.160.0 ou superior; esta cena mantém Three.js 0.160.0.
- **Rig:** `game`, com hierarquia de ossos apropriada para personagem jogável.
- **Animações carregadas:** `idle`, `walk`, `run`, `jump`; não carregar o conjunto completo de 261 clipes.
- **Detalhe:** `medium`, para equilibrar legibilidade e custo em tempo real.
- **Licença do código Ara:** MIT. Os dados MakeHuman usados para os personagens são CC0; os movimentos são creditados ao CMU Graphics Lab. Os respectivos créditos devem ser mantidos ao redistribuir a biblioteca ou os dados.
- **Plano de contingência:** se o CDN/builder falhar, a cena cria um humano procedural provisório e define `CARVAHALL_ERAGON_SOURCE='procedural-fallback'`. Esse fallback não é considerado modelo final nem substitui a validação visual.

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
3. carregamento efetivo do modelo Ara (não apenas fallback);
4. altura do personagem em metros e presença do modelo no grupo do jogador;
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

## Atualização de colisão da câmera — 20261128-11
- Os pontos centrais dos troncos são registrados quando a floresta é instanciada.
- A câmera testa seu percurso contra os troncos, além de edifícios e superfície do terreno.
- Os testes verificam que os dados de colisão foram criados; a validação visual de aproximação e contorno continua pendente.
