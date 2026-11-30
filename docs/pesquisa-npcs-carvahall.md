# Carvahall — pesquisa e plano de população NPC

**Fonte narrativa:** *Eragon*, de Christopher Paolini, primeiro romance. A cena corresponde à Carvahall da visita inicial de Eragon; não misturar acontecimentos, condições ou cronologias posteriores de *Eldest* e outros volumes.

## O que o romance sustenta

- Carvahall é um povoado rural pequeno, isolado, com casas de troncos, varandas e chaminés.
- A vida social acontece também do lado de fora: ao anoitecer, moradores conversam em voz alta e mulheres chamam os homens de volta para casa.
- Há atividades comerciais e de ofício. Sloan é o açougueiro; Katrina é sua filha. Horst é o ferreiro; seus filhos Albriech e Baldor são associados à oficina. Gedric trabalha com curtimento de peles e mantém as tinas nos arredores.
- Gertrude é a curandeira da vila.
- A taverna aparece como estabelecimento, mas o primeiro romance não fixa um nome para ela nem descreve minuciosamente seu interior.
- A feira de inverno já existe como situação narrativa separada, ativada pela tecla T, com vendedores, compradores, crianças, tendas e circulação entre o campo e a rua.

A profissão pode ser canônica enquanto o movimento específico da tarefa é uma interpretação funcional.

## Atividades que serão representadas

| NPC / grupo | Local | Atividade no mundo | Classificação |
|---|---|---|---|
| Horst | Forja | Martelar peças na bigorna, pausar e retomar o trabalho | Profissão canônica; ciclo de trabalho inferido |
| Albriech e Baldor | Forja e pátio | Ajudar na oficina e transportar material entre áreas | Vínculo familiar/profissional canônico; trajeto inferido |
| Sloan | Açougue | Atender moradores, alternar balcão e entrada | Profissão canônica; atendimento como rotina inferida |
| Katrina | Rua e entorno do açougue | Circular pela vila e fazer pausas | Identidade canônica; trajeto interpretativo |
| Gedric | Tanoaria periférica | Trabalhar junto às tinas e movimentar ferramentas | Profissão e local canônicos; gestos inferidos |
| Gertrude | Casa e caminhos da vila | Circular em rotina de cuidados, sem iniciar atendimento ao jogador | Profissão canônica; caminho interpretativo |
| Elain | Entorno residencial | Pequenas tarefas domésticas e circulação | Identidade contextual; rotina interpretativa |
| Atendente anônimo da taverna | Taverna | Entrar, sair, conversar e cuidar do estabelecimento | Local canônico; identidade e tarefas não especificadas |
| Trabalhador anônimo da taverna | Interior | Varrer e organizar o espaço | Ambientação interpretativa |
| Lenhador anônimo | Borda do povoado | Cortar lenha em um cepo e deixar toras empilhadas | Inferência funcional, não personagem ou cena atribuída ao livro |
| Carregador de lenha | Entre pátio e casas | Transportar toras | Inferência funcional |
| Moradores idosos e adultos | Rua/varandas | Conversar, caminhar, descansar e voltar para casa | Vida comunitária sustentada pelo romance; posições interpretativas |
| Criança | Rua | Pequenos deslocamentos e brincadeira | Crianças são descritas no mercado de inverno; rotina ao anoitecer é interpretação |

## O que não será feito nesta etapa

- Nenhum diálogo, comércio, missão, botão de interação ou reação a Eragon.
- Nenhuma interação com Saphira.
- Nenhum NPC perseguindo, bloqueando ou seguindo o jogador.
- Nenhuma rotina baseada em acontecimentos posteriores ao primeiro romance.
- Nenhum nome próprio inventado para a taverna ou para habitantes anônimos.

## Direção visual

Os NPCs usam Ara 3D Gen 0.20.0, com rig de jogo e variação de idade, peso, estatura, musculatura, cabelo, barba e roupa. A aparência individual não descrita pelo romance é uma decisão artística, não cânone.

Modelos são gerados localmente para o repositório. A versão low é usada nos dois formatos, com carregamento progressivo por proximidade para proteger a performance mobile.

## Rotinas e runtime

O módulo js/10-town-npcs.js reúne carregamento progressivo de modelos Ara, mixer de animações por personagem, caminhos com pontos de trabalho e pausas, estados de caminhada/corrida/conversa/tarefa, ferramentas para forja, lenha e curtume e entrada/saída da taverna.

## Origem e licenças

- Ara 3D Gen: https://github.com/olatunde85/3d-gen — MIT.
- Dados MakeHuman usados pelo gerador: CC0, conforme documentação do Ara.
- Animações incorporadas pelo Ara: CMU Motion Capture Database; conferir a atribuição indicada pelo gerador.
- Os parâmetros e a composição dos perfis deste projeto são dados de configuração próprios; não redistribuir assets externos sem verificar a licença.

## QA pendente após geração

- [ ] Confirmar que os 17 GLBs foram gerados e que Idle/Walk existem.
- [ ] Conferir visualmente rostos, proporções, roupas e cabelo em distância de exploração.
- [ ] Ajustar posição de ferramentas nas mãos (bigorna, machado e vareta).
- [ ] Conferir a entrada e saída pela porta da taverna.
- [ ] Inspecionar caminhos para impedir paredes, água, mobiliário e sobreposição entre pessoas.
- [ ] Medir chamadas de desenho, triângulos e memória no mobile.
- [ ] Fazer capturas desktop e mobile antes de aprovar a população.
