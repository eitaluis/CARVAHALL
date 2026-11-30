# Padrão de NPCs — Alagaësia / ELEA

**Escopo:** todas as cidades, vilas, fortalezas, acampamentos e demais lugares habitados nos projetos de Alagaësia/ELEA. Carvahall é a primeira implementação, não um sistema exclusivo dela.

## Princípio

Todo espaço habitado deve parecer ocupado por pessoas que vivem e trabalham ali, mesmo quando o jogador não está interagindo. NPCs são agentes ambientais autônomos, não apenas decoração parada.

## Pesquisa narrativa obrigatória

Para cada novo local, consultar o livro e o período/capítulo que fundamenta a cena. Registrar separadamente:

1. **Cânone explícito:** quem vive ou trabalha no lugar; profissões; ações, encontros, deslocamentos e costumes descritos no texto.
2. **Inferência funcional:** movimentos e tarefas necessários para tornar visível uma profissão canônica (por exemplo, um ferreiro precisa trabalhar na forja).
3. **Ambientação genérica:** atividades cotidianas plausíveis que não contradizem a obra, claramente marcadas como interpretação.

Não transportar costumes, profissões, nomes, arquitetura ou tecnologia de outra cidade sem fonte narrativa. Não misturar períodos diferentes da saga quando o escopo do cenário for um livro específico.

## O que cada povoado deve ter

- População com homens e mulheres, adultos, jovens e idosos; variedade de estatura, peso, estrutura corporal, cabelo, rosto, pele e vestuário, sem uniformizar todos os habitantes.
- NPCs nomeados quando o livro os identifica e personagens anônimos quando a fonte não fornece nomes.
- Atividades de trabalho e vida cotidiana coerentes com as construções e os ofícios locais.
- Deslocamentos entre espaços públicos, casas, oficinas, comércios e áreas de trabalho.
- Ações estacionárias e cíclicas: produzir, preparar, carregar, limpar, negociar, conversar, descansar, observar e outras que a fonte sustentar.
- Entrada e saída de edifícios quando a arquitetura e a rotina permitirem.
- Conversas e cooperação entre NPCs e uso de objetos e mobiliário do próprio cenário.

A população e as rotinas devem ser específicas de cada local. Uma vila rural não deve reutilizar automaticamente o comportamento de uma cidade, fortaleza ou comunidade élfica.

## Comportamento autônomo

Cada NPC recebe uma definição de dados que descreve identidade, aparência, local de trabalho, sequência de pontos, velocidade, atividade e duração aproximada de cada tarefa. O ciclo básico é:

trabalho/vida cotidiana → deslocamento → chegada → outra atividade → retorno ou próximo destino.

Os caminhos devem respeitar portas, paredes, mobiliário, terreno, água e áreas inacessíveis. NPCs próximos devem evitar empilhar-se ou atravessar uns aos outros. Movimentos precisam variar de ritmo e fase; não sincronizar toda a população.

## Aparência e animação

A direção preferencial do projeto é Ara 3D, usando personagens humanos rigados e animações compatíveis com o jogo. Variar parâmetros de corpo, idade, cabelo, rosto, barba, pele e roupa. Usar modelos leves para a multidão e reservar maior detalhe para personagens próximos ou importantes.

Quando não houver uma animação pronta para um ofício, criar uma ação específica com o rig e objetos adequados (por exemplo, martelar na bigorna ou cortar lenha no cepo). Não fingir que uma animação genérica corresponde a uma ação canônica: a atividade pode ser canônica enquanto a coreografia é interpretação.

Cada asset deve ter origem, licença e proveniência documentadas. A base técnica de Carvahall usa Ara 3D Gen 0.20.0 (gerador MIT), dados MakeHuman (CC0) e animações baseadas na CMU Motion Capture Database.

## Interação com o jogador

A população deve funcionar sem exigir comandos do jogador. NPCs podem interagir entre si e com o cenário. Conversa, comércio, missões, combate, diálogos, reações ao jogador e qualquer interação direta são sistemas separados e **não devem ser adicionados automaticamente**. Só implementar quando solicitado para aquele cenário.

## Desktop e mobile

Manter a mesma população, modelos, rotinas, horários, atividades, posições e lógica nos dois formatos. A diferença permitida é técnica (nível de detalhe, distância de carregamento e orçamento de renderização) e de interface/controle; não criar uma vila diferente no mobile.

Usar carregamento progressivo por proximidade, limites de concorrência, descarte de recursos distantes e testes de desempenho. O cenário não deve esperar que todos os modelos estejam carregados para permitir a exploração.

## Checklist por local

- [ ] Ler o livro e registrar capítulo/período.
- [ ] Separar pessoas, profissões e rotinas canônicas de inferências.
- [ ] Mapear edifícios, portas, estações de trabalho e rotas.
- [ ] Definir diversidade visual e personagens nomeados/anônimos.
- [ ] Pesquisar/gerar modelos rigados e animações; verificar licença e compatibilidade.
- [ ] Configurar atividades, ferramentas e objetos com os quais os NPCs trabalham.
- [ ] Implementar deslocamento, estados, pausas e entrada/saída.
- [ ] Verificar colisões, caminhos e densidade.
- [ ] Testar o mesmo sistema em desktop e mobile.
- [ ] Confirmar que não foram criadas interações com o jogador sem solicitação.

## Interface de dados reutilizável

Cada projeto define seus habitantes por registros equivalentes a:

- id, name, canonicalIdentity
- model / parâmetros Ara
- profession, task, workstation
- route[], speed, dwell
- animations, props
- canonSource, interpretationNotes

O runtime deve interpretar esses registros; a pesquisa e o conteúdo de cada cidade permanecem próprios daquele livro e daquele lugar.
