# AGENTS — CARVAHALL / ELEA

Antes de qualquer alteração, leia o [SKILL ALAGAESIA](https://github.com/eitaluis/ELEA/blob/main/SKILL.md), o [AGENTS central](https://github.com/eitaluis/ELEA/blob/main/AGENTS.md), a arquitetura, o contrato de cena, o pipeline e os documentos deste repositório.

## Dono da localidade

Este repositório mantém somente o conteúdo local de Carvahall: geografia, edifícios, interiores, props, vegetação, som, colisores e pontos de interesse. O runtime ELEA mantém Eragon, Saphira, câmera, input, física compartilhada, mapa e interações globais.

## Reinício limpo

A branch \`legacy-archive\` contém apenas o snapshot histórico. É excluída por completo da nova produção. Não copiar, adaptar, importar ou usar como referência técnica/visual qualquer código, geometria, asset, medida, screenshot, layout, animação ou decisão daquela branch.

## Gate obrigatório de assets

Nenhum asset visual final pode ser baixado, criado, modificado, substituído, integrado ou commitado antes de:
1. pesquisar as passagens do livro;
2. classificar cânone, referência e inferência;
3. pesquisar fontes oficiais e analogias adequadas;
4. comparar assets reais, origem, licença e dados técnicos;
5. apresentar prévias visuais reais ao usuário;
6. receber aprovação explícita.

Primitivas geométricas só podem existir como blockout técnico temporário, claramente identificado e sem pretensão de arte final.

## Interações

A cidade apenas registra pontos no contrato global. Não instalar listeners de teclado próprios nem criar sistemas locais de abrir porta, sentar ou deitar. A ação lógica compartilhada é E no desktop e o botão contextual equivalente no mobile.

- Porta: abrir uma única vez; depois permanece aberta. Não oferecer ação de fechar.
- Cadeira/banco: sentar; E novamente levanta.
- Cama: deitar; E novamente levanta.
- Poço: puxar e devolver o balde por mecanismo de manivela.
- Forja: bombear fole como interação demonstrativa; não simular operação perigosa.
- Objetos examináveis: bigorna, balcão e outros elementos locais.

Desktop e mobile devem usar a mesma cena, geometria, lógica e interações.



## População local de NPCs

Carvahall fornece roster, recorte temporal, profissões, tarefas, rotas, estações e evidências do livro. O motor de NPCs é compartilhado pelo ELEA; não implementar uma segunda máquina de estados, controlador ou carregador dentro da cidade. Separar cânone textual, inferência funcional e ambientação; não misturar períodos. Nesta fase, NPCs não interagem diretamente com Eragon ou Saphira. Seguir o gate visual antes de gerar/integrar modelos, roupas, ferramentas ou animações. Consulte `docs/POPULACAO-NPCS.md` e o [sistema global](https://github.com/eitaluis/ELEA/blob/main/docs/SISTEMA-GLOBAL-DE-NPCS.md).
