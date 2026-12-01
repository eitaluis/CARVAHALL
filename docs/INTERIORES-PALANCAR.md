# Interiores Palancar — prioridade de produção

Decisão do usuário, 01/12/2026: antes de estender o vale, todas as construções habitáveis devem ter identidade visual própria, interiores completos e interativos, e câmera de terceira pessoa próxima que se adapta automaticamente ao entrar/sair, sem visão de maquete nem teto removido. Referência funcional: GTA (não importar seus assets). O runtime ELEA controla câmera, interações e movimento; a localidade declara zonas e conteúdo.

Correção desta etapa: removida ocultação automática de telhados/chaminés/fumaça; corrigidos os fechamentos de empena (eixo X da cumeeira); zonas internas declaradas para 5 casas residenciais, forja de Horst, Seven Sheaves, açougue de Sloan, casa/varanda/celeiro de Garrow. Sem novos assets ou redesign final. Preserva o sistema de portas de abertura única e conteúdo existente. Os interiores ainda não têm qualidade final: as cinco residências usam arranjo genérico e a forja/taverna/açougue/fazenda têm props provisórios. Pesquisa e gate visual específicos por imóvel antes de novos assets.

## Próximos conjuntos (a pesquisar/aprovar)
- Seven Sheaves: salão, balcão, mesas, bancos, lareira e objetos de serviço; circulação entre mesas.
- Forja de Horst: braseiro, bigorna, ferramentas, fole, bancada e recipiente; área de trabalho distinta.
- Açougue de Sloan: salão e área dos fundos com circulação e objetos de trabalho.
- Casas de moradores: layouts/ocupação e inventário distintos, sem atribuir identidade canônica a casas genéricas.
- Garrow: cozinha, cômodos domésticos, varanda, celeiro, armazenamento e poço; casa intacta no início de Eragon.

Critério de pronto por imóvel: teto/paredes/piso presentes, câmera navegável em espaços estreitos, iluminação interior adequada, colisões, objetos proporcionais, interações acessíveis por E/toque, sem interação através de parede; origem/licença e custo dos assets registrados, inspeção desktop/mobile. Não marcar qualidade final antes de QA visual. Não avançar para Therinsford/Utgard até esta revisão de interiores.


## Garrow — cozinha e quarto (01/12/2026)
Quatro modelos CC0 aprovados; `garrow-props.js` usa API oficial e glTF 1K, valida dependências/hosts, limita 8 MiB por modelo e triângulos, normaliza pivot/escala, descarrega ao sair de 90 m e registra métricas. Mesa, dois bancos, lanterna e tigela; fallback para mesa/bancos se origem falhar; sem otimização offline. Luz da lanterna acionável por E/toque quando modelo carregado. Quarto separado por segunda porta com colisor e abertura única; cama, cômoda, criado e prateleiras são volumes temporários com materiais existentes, não arte final. Planta interpretativa. Eragon, Palancar Valley: lanterna, mesa, fogão, utensílios, segunda porta; Dragon Tales: piso de pinho, cama, cômoda, criado, coleção natural. Coleção, utensílios reais, demais cômodos, poses/anim, luz de janela e QA visual pendentes. 7 verificações sintéticas e parsing JS. Binários/CORS/WebGL não verificados. NPCs regionais preservados.
