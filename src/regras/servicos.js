const S = (id, name, duration, price, yasminePrice = 0) => ({ id, name, category: 'Esmalteria', duration, price, yasminePrice });
const PADRAO = [
  S('alongamento', 'Alongamento', 180, 265, 350),
  S('alongamento_individual', 'Alongamento Individual', 15, 15),
  S('base_rubber', 'Base Rubber', 120, 135, 190),
  S('lente_contato', 'Lente de Contato', 150, 190),
  S('manutencao', 'Manutenção', 150, 165, 230),
  S('mao_esmaltacao_gel', 'Mão Esmaltação em Gel', 90, 115, 170),
  S('pe_esmaltacao_gel', 'Pé Esmaltação em Gel', 60, 95),
  S('pe_normal', 'Pé Normal', 60, 50),
  S('spa', 'Spa', 60, 110),
  S('spa_pes_gel', 'Spa dos Pés com Esmaltação em Gel', 90, 165),
  S('spa_pes_normal', 'Spa dos Pés com Esmaltação Normal', 90, 130)
];
const chave = (t) => String(t || '').trim().toLowerCase();

// Junta o catálogo padrão com o que foi salvo. Cadastrar um serviço novo não apaga
// os outros; remover grava active:false, para o padrão não reaparecer.
export function montarServicos(salvos = []) {
  const restantes = PADRAO.filter((p) => !salvos.some((s) => s.id === p.id || chave(s.name) === chave(p.name)));
  const editados = salvos.map((s) => ({ ...PADRAO.find((p) => p.id === s.id), ...s }));
  return [...restantes, ...editados]
    .filter((s) => s.active !== false && s.name)
    .sort((a, b) => a.name.localeCompare(b.name));
}
