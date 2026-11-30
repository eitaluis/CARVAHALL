# Estado da reconstrução — 30/11/2026

## Fase atual
**Blockout navegável e vertical slice de interação.** A geometria é temporária, gerada por primitivas Three.js e não pretende definir a aparência final de Carvahall.

## Conteúdo do primeiro corte
- Terreno plano de teste e faixa de rio/estrada em geometria neutra.
- Três casas com interior aberto para validação da circulação.
- Forja, Seven Sheaves e açougue com interior de teste.
- Poço com manivela e balde em animação simples.
- Portas com abertura unilateral persistente.
- Cadeiras/bancos com ação sentar/levantar.
- Cama com ação deitar/levantar.
- Colisores simples para impedir atravessar paredes e edifícios.

## Não concluído
- Paisagem real de Palancar Valley, relevo, cataratas e hidrologia.
- Modelos e materiais finais de casas, telhados, varandas, ferramentas e móveis.
- Personagens/NPCs e suas rotinas.
- Animações definitivas de sentar/deitar, porta, fole e trabalho.
- Iluminação e som finais.
- Otimização de LOD/instancing, streaming e integração final com o Atlas.
- QA visual em desktop e mobile.

## Asset gate
Nenhum asset externo final foi baixado, adaptado ou integrado. A lista de candidatos continua em pesquisa/apresentação. A aprovação visual não é presumida.



## NPCs — próxima etapa
- [x] Sistema global de população autônoma documentado em ELEA: https://github.com/eitaluis/ELEA/blob/main/docs/SISTEMA-GLOBAL-DE-NPCS.md.
- [x] Pesquisa inicial da população de Carvahall registrada em `docs/POPULACAO-NPCS.md`.
- [ ] Fixar recorte temporal ativo e separar variantes de outros livros.
- [ ] Apresentar e aprovar prévias reais de modelos, vestuário e animações.
- [ ] Criar roster e rotinas locais usando exclusivamente o runtime global ELEA.
- [ ] Implementar NPCs ambientais sem interação direta com Eragon/Saphira nesta fase.

Nenhum modelo de NPC está aprovado ou integrado. Nenhum GLB antigo foi mantido no novo blockout. A geração começa novamente após o gate visual da SKILL ALAGAESIA.
