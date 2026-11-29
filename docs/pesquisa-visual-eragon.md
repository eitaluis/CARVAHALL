# Pesquisa visual — Eragon (primeiro romance)

**Data:** 29/11/2026  
**Fase:** 18 — pesquisa de aparência e aprovação visual  
**Estado:** pesquisa concluída; nenhuma alteração de parâmetros aprovada ou aplicada.

## Cânone confirmado

- A apresentação oficial de *Eragon (Book One)* identifica o personagem com quinze anos.
- O documento-base do CARVAHALL e a ficha anterior do personagem já separam os traços visuais não definidos com precisão pelo primeiro romance — rosto, olhos, cabelo e cores da roupa — de elementos diretamente descritos.
- Portanto, idade e contexto de jovem criado numa fazenda são referências narrativas; corte/cor exata do cabelo, olhos, rosto e paleta do traje devem ser aprovados como interpretação visual.

## Referência visual publicada

A edição ilustrada de 20 anos de *Eragon* inclui pinturas novas de Sidharth Chaturvedi. A página do próprio ilustrador identifica a seleção como amostras da edição ilustrada, executadas em óleo ou tinta, com Penguin Random House como cliente. A obra **First Flight** oferece uma interpretação oficial publicada de Eragon em viagem: aparência jovem, cabelo escuro irregular, túnica azul e equipamento de viagem.

A referência é uma interpretação editorial autorizada, não uma descrição canônica obrigatória para cada detalhe. Não se usa a adaptação cinematográfica como padrão visual.

## Modelo Ara atual

Arquivo-fonte: assets/characters/eragon.params.json  
Gerador: Ara 3D Gen 0.20.0

| Parâmetro | Valor atual |
|---|---|
| Idade | 15 anos (age: 0.2767857142857143) |
| Corpo | muscle 0.44, weight 0.42, height 0.50, proportions 0.53 |
| Cabelo | short02, #493329 |
| Olhos | brown |
| Barba / expressão | none / neutral |
| Parte superior | long_tunic, azul acinzentada #40536b |
| Calças | trousers, castanho #514332 |
| Calçados | combat_boots |
| Acessórios | belt, arm_wraps |
| Rig / pose | game, A-pose |

Altura medida na exportação: aproximadamente 1,50 m. O jogo usa atualmente o GLB low otimizado como opção de abertura; medium e high permanecem versionados.

## Observações da captura existente

- O personagem é um modelo humano Ara real, rigado e animado.
- O cabelo short02 parece rente e muito regular na vista de corpo inteiro.
- A túnica azul desce pela coxa e reduz a leitura das calças; as amarrações claras dos antebraços tornam-se um destaque visual.
- A escala da captura isolada não permite aprovar detalhes faciais; são necessárias vistas aproximadas de frente, perfil e costas.

## Proposta para a próxima aprovação

1. Preservar idade 15, rosto juvenil, aparência esguia e ausência de barba.
2. Comparar o cabelo atual com duas variantes MakeHuman curtas e mais irregulares, sempre escolhidas entre IDs válidos do Ara.
3. Preservar a leitura azul/terrosa da referência ilustrada, mas testar uma túnica com silhueta de roupa de viagem, calças claramente visíveis, botas e amarrações menos dominantes.
4. Verificar face/mandíbula/olhos em close antes de mexer em sliders de face.
5. Não regenerar os GLBs nem modificar o runtime antes de o usuário aprovar uma das direções.

## Fontes

- Christopher Paolini, página oficial de *Eragon (Book One)*: https://www.paolini.net/works/
- Christopher Paolini, anúncio da edição ilustrada: https://www.paolini.net/2023/03/13/illustrated-edition/
- Sidharth Chaturvedi, galeria oficial **Eragon: The Illustrated Edition**: https://www.sidharthchaturvedi.com/eragon
- Random House Children's Books, *Eragon: The Illustrated Edition*: https://www.rhcbooks.com/books/726364/eragon-the-illustrated-edition-by-christopher-paolini-illustrated-by-sidharth-chaturvedi
- Ara 3D Gen, código e parâmetros: https://github.com/olatunde85/3d-gen

**Gate de aprovação:** aguardar inspeção das vistas e decisão do usuário antes de mudar eragon.params.json.


## Capturas de referência do Ara atual

- [x] Vista frontal neutra (desktop e mobile).
- [x] Vista de perfil neutra (desktop e mobile).
- [x] Vista traseira neutra (desktop e mobile).
- [x] Teste Chromium passou ao carregar o GLB, confirmar as quatro animações e alternar câmera.

As imagens foram geradas no artefato `carvahall-headless-preview` da execução GitHub Actions 46322359002. Elas documentam o modelo atual; não constituem aprovação do rosto, cabelo, roupa ou proporções.
