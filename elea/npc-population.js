import { PALANCAR_REGIONAL_HUMANS, PALANCAR_FAUNA_PLAN } from "./regional-population.js";

/**
 * Carvahall — everyday population before the Ra'zac crisis in Eragon.
 * Character facts are documented in docs/POPULACAO-NPCS.md.
 * Exact coordinates, routes and pauses are production interpretation.
 * Human visual keys use integrated Ara GLB archetypes from ELEA; final visual QA remains pending.
 */
const outdoor = (points) => points.map(([x, z, dwell = 6, yaw]) => ({
  position: [x, 0, z], dwell, mode: "idle", terrain: true, ...(yaw == null ? {} : { yaw })
}));
const indoor = (points) => points.map(([x, z, dwell = 7, mode = "idle", yaw]) => ({
  position: [x, 0.14, z], dwell, mode, ...(yaw == null ? {} : { yaw })
}));

export const CARVAHALL_NPC_POPULATION = {
  id: "carvahall",
  periodId: "eragon-before-razac-crisis",
  sourceBook: "Eragon",
  visualStatus: "Ara-GLB-archetypes-integrated-pending-visual-QA",
  finalAssetsApproved: false,
  candidateModelsIntegrated: true,
  settings: { visibleDistance: 165, simulationDistance: 112, maxActors: 12 + PALANCAR_REGIONAL_HUMANS.length },
  actors: [
    {
      combat: { courage: 0.94, allies: ["albriech","baldor","elain"] }, // production interpretation, not canon
      id: "horst", displayName: "Horst", identityType: "named", profession: "Ferreiro", visualKey: "workerMale",
      canonStatus: "profissão canônica; rotina inferida",
      evidence: "Ferreiro de Carvahall; a forja e o trabalho com metal aparecem em Eragon.",
      scale: 1.04, speed: 0.48,
      route: indoor([[-11.75,-39.75,18,"work",0.1],[-14.55,-40.35,7,"idle",-0.45],[-16.2,-38.9,8,"work",0.8],[-11.75,-39.75,16,"work",0.1]])
    },
    {
      combat: { courage: 0.84, allies: ["horst","baldor","elain"] }, // production interpretation, not canon
      id: "albriech", displayName: "Albriech", identityType: "named", profession: "Filho de Horst", visualKey: "workerMale",
      canonStatus: "relação familiar canônica; rotina ambiental inferida",
      evidence: "Filho de Horst e Elain; não se atribui um ofício específico nesta rotina.",
      scale: 0.99, speed: 0.72,
      route: outdoor([[-18.1,-32.9,10],[ -15.2,-31.8,5],[-9,-32.7,9],[-12.6,-33.2,5]])
    },
    {
      combat: { courage: 0.74, allies: ["horst","albriech","elain"] }, // production interpretation, not canon
      id: "baldor", displayName: "Baldor", identityType: "named", profession: "Filho de Horst", visualKey: "workerMale",
      canonStatus: "relação familiar canônica; rotina ambiental inferida",
      evidence: "Filho de Horst e Elain; a circulação é interpretação, sem inventar profissão.",
      scale: 1.01, speed: 0.68,
      route: outdoor([[-7.3,-28.2,7],[-3.4,-26.4,6],[0.5,-30.6,7],[-4.8,-33.1,5]])
    },
    {
      combat: { courage: 0.8, allies: ["katrina"] }, // production interpretation, not canon
      id: "sloan", displayName: "Sloan", identityType: "named", profession: "Açougueiro", visualKey: "workerMale",
      canonStatus: "profissão e cena do balcão canônicas; rota inferida",
      evidence: "Em Eragon, Sloan aparece atrás do balcão, limpando-o com um pano e usando avental manchado.",
      scale: 1.02, speed: 0.42,
      route: indoor([[24.45,41.75,20,"work",Math.PI],[22.35,40.65,4,"idle",Math.PI],[22.35,39.9,2,"idle",Math.PI],[23.7,38.45,10,"work",0],[22.35,40.65,3,"idle",0],[24.45,41.75,18,"work",Math.PI]])
    },
    {
      combat: { courage: 0.24, allies: ["sloan"] }, // production interpretation, not canon
      id: "katrina", displayName: "Katrina", identityType: "named", profession: "Filha de Sloan", visualKey: "youngFemale",
      canonStatus: "relação e presença canônicas",
      evidence: "Filha de Sloan; tem dezesseis anos na cena do açougue. Não é definida como funcionária.",
      scale: 0.94, speed: 0.7,
      route: outdoor([[22.2,47,8,Math.PI],[26.2,47.8,6],[27.8,45.9,7],[23.7,46.2,8]])
    },
    {
      id: "morn", displayName: "Morn", identityType: "named", profession: "Taverneiro · Seven Sheaves", visualKey: "workerMale",
      canonStatus: "profissão e estabelecimento canônicos; atendimento inferido",
      evidence: "Morn é o taverneiro de Carvahall; servir e circular pelo salão são rotinas funcionais inferidas.",
      scale: 1.03, speed: 0.53,
      route: indoor([[-16.25,36.4,17,"work",Math.PI/2],[-13,36.5,8,"idle",0],[-11.9,40.5,7,"work",-Math.PI/2],[-13.2,42,5,"idle",Math.PI],[-16.25,36.4,15,"work",Math.PI/2]])
    },
    {
      combat: { courage: 0.24, allies: [] }, // production interpretation, not canon
      id: "gertrude", displayName: "Gertrude", identityType: "named", profession: "Curandeira", visualKey: "elderFemale",
      canonStatus: "profissão canônica; rotina ambiental inferida",
      evidence: "Curandeira da vila; é chamada para cuidar de Garrow após o ataque dos Ra'zac. Nenhum evento posterior é antecipado aqui.",
      scale: 0.97, speed: 0.58,
      route: outdoor([[-35,38,9],[-30.5,31.5,7],[-25.5,24,8],[-29.5,30.5,6]])
    },
    {
      combat: { courage: 0.35, allies: ["horst","albriech","baldor"] }, // production interpretation, not canon
      id: "elain", displayName: "Elain", identityType: "named", profession: "Família de Horst · culinária", visualKey: "adultFemale",
      canonStatus: "relação canônica; referência culinária oficial; rotina inferida",
      evidence: "Esposa de Horst e mãe de Albriech e Baldor; material oficial complementar menciona sua habilidade culinária.",
      scale: 0.96, speed: 0.46,
      route: outdoor([[-25,-3,18],[-28.2,-1.5,6],[-21.9,-1.2,7],[-25,-3,15]])
    },
    {
      id: "gedric", displayName: "Gedric", identityType: "named", profession: "Curtidor", visualKey: "workerMale",
      canonStatus: "ofício e tinas canônicos; localização de produção aproximada",
      evidence: "Ligado ao curtume e às tinas de curtimento nos arredores da vila.",
      interpretation: "Permanece no setor periférico; a instalação do curtume ainda não está construída nesta versão.",
      scale: 1.02, speed: 0.4,
      route: outdoor([[-43,-13,22,Math.PI/2],[-40.5,-12,8],[-43,-13,18]])
    },
    {
      id: "resident-south", displayName: "Morador", identityType: "anonymous", profession: "Habitante de Carvahall", visualKey: "workerMale",
      canonStatus: "ambientação interpretativa",
      evidence: "A existência de moradores anônimos é compatível com o povoado habitado; identidade e rotina são criação de produção.",
      scale: 0.98, speed: 0.82,
      route: outdoor([[3,55,5],[4.2,37,5],[1.8,20,6],[2,39,5]])
    },
    {
      id: "resident-center", displayName: "Moradora", identityType: "anonymous", profession: "Habitante de Carvahall", visualKey: "adultFemale",
      canonStatus: "ambientação interpretativa",
      evidence: "A existência de moradores anônimos é compatível com o povoado habitado; identidade e rotina são criação de produção.",
      scale: 0.95, speed: 0.7,
      route: outdoor([[8.5,19,7],[11,9,6],[8,-2,6],[5.8,8,6]])
    },
    {
      id: "resident-north", displayName: "Morador", identityType: "anonymous", profession: "Habitante de Carvahall", visualKey: "workerMale",
      canonStatus: "ambientação interpretativa",
      evidence: "A existência de moradores anônimos é compatível com o povoado habitado; identidade e rotina são criação de produção.",
      scale: 1.02, speed: 0.76,
      route: outdoor([[5,-48,6],[8,-31,6],[4,-18,5],[1.5,-34,6]])
    }
    ,...PALANCAR_REGIONAL_HUMANS
  ],
  pendingRegionalFauna: PALANCAR_FAUNA_PLAN
};
