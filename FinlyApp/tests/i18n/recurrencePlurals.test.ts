import { describe, expect, it } from 'vitest';
import { tFor } from '../../src/i18n';
import { LANGUAGES, type Language } from '../../src/constants/languages';

const FROM = '2026-01-01';

interface PluralExpectations {
  count0: string;
  count1: string;
  count2: string;
  skipped1: string;
  skipped2: string;
  backfill1: string;
  backfill2: string;
  warning1: string;
  warning2: string;
  title1: string;
  title2: string;
  confirm1: string;
  confirm2: string;
}

const EXPECTATIONS: Record<Language, PluralExpectations> = {
  en: {
    count0: 'No transactions will be created now',
    count1: '1 transaction will be created',
    count2: '2 transactions will be created',
    skipped1: '1 occurrence will be skipped',
    skipped2: '2 occurrences will be skipped',
    backfill1: 'Adds 1 missed transaction',
    backfill2: 'Adds 2 missed transactions',
    warning1: `This will skip 1 occurrence starting ${FROM}. No transactions will be created for it now. You can add it later with "Future + past".`,
    warning2: `This will skip 2 occurrences starting ${FROM}. No transactions will be created for them now. You can add them later with "Future + past".`,
    title1: 'Skip occurrence?',
    title2: 'Skip occurrences?',
    confirm1: 'Skip it',
    confirm2: 'Skip them',
  },
  es: {
    count0: 'No se creará ninguna transacción ahora',
    count1: 'Se creará 1 transacción',
    count2: 'Se crearán 2 transacciones',
    skipped1: 'Se omitirá 1 ocurrencia',
    skipped2: 'Se omitirán 2 ocurrencias',
    backfill1: 'Añade 1 transacción omitida',
    backfill2: 'Añade 2 transacciones omitidas',
    warning1: `Se omitirá 1 ocurrencia a partir de ${FROM}. No se creará ninguna transacción por ella ahora. Puedes añadirla más tarde con "Futuro + pasado".`,
    warning2: `Se omitirán 2 ocurrencias a partir de ${FROM}. No se creará ninguna transacción por ellas ahora. Puedes añadirlas más tarde con "Futuro + pasado".`,
    title1: '¿Omitir la ocurrencia?',
    title2: '¿Omitir las ocurrencias?',
    confirm1: 'Omitirla',
    confirm2: 'Omitirlas',
  },
  ca: {
    count0: 'No es crearà cap transacció ara',
    count1: 'Es crearà 1 transacció',
    count2: 'Es crearan 2 transaccions',
    skipped1: "S'ometrà 1 ocurrència",
    skipped2: "S'ometran 2 ocurrències",
    backfill1: 'Afegeix 1 transacció omesa',
    backfill2: 'Afegeix 2 transaccions omeses',
    warning1: `Ometrà 1 ocurrència a partir de ${FROM}. No es crearà cap transacció per ella ara. Pots afegir-la més tard amb "Futur + passat".`,
    warning2: `Ometrà 2 ocurrències a partir de ${FROM}. No es crearà cap transacció per elles ara. Pots afegir-les més tard amb "Futur + passat".`,
    title1: "Ometre l'ocurrència?",
    title2: 'Ometre ocurrències?',
    confirm1: 'Ometre-la',
    confirm2: 'Ometre-les',
  },
  gl: {
    count0: 'Non se creará ningunha transacción agora',
    count1: 'Crearase 1 transacción',
    count2: 'Crearanse 2 transaccións',
    skipped1: 'Omitirase 1 ocorrencia',
    skipped2: 'Omitiranse 2 ocorrencias',
    backfill1: 'Engade 1 transacción omitida',
    backfill2: 'Engade 2 transaccións omitidas',
    warning1: `Omitirase 1 ocorrencia a partir de ${FROM}. Non se creará ningunha transacción por ela agora. Podes engadila máis tarde con "Futuro + pasado".`,
    warning2: `Omitiranse 2 ocorrencias a partir de ${FROM}. Non se creará ningunha transacción por elas agora. Podes engadilas máis tarde con "Futuro + pasado".`,
    title1: 'Omitir a ocorrencia?',
    title2: 'Omitir ocorrencias?',
    confirm1: 'Omitila',
    confirm2: 'Omitilas',
  },
  eu: {
    count0: 'Orain ez da transakziorik sortuko',
    count1: '1 transakzio sortuko da',
    count2: '2 transakzio sortuko dira',
    skipped1: '1 errepikapen saltatuko da',
    skipped2: '2 errepikapen saltatuko dira',
    backfill1: '1 falta den transakzio gehitzen du',
    backfill2: '2 falta diren transakzio gehitzen ditu',
    warning1: '2026-01-01(e)tik aurrera 1 errepikapen saihestuko da. Orain ez da transakziorik sortuko harentzat. Geroago gehitu dezakezu "Etorkizuna + iragana" aukerarekin.',
    warning2: '2026-01-01(e)tik aurrera 2 errepikapen saihestuko dira. Orain ez da transakziorik sortuko haientzat. Geroago gehitu ditzakezu "Etorkizuna + iragana" aukerarekin.',
    title1: 'Errepikapena saihestu?',
    title2: 'Errepikapenak saihestu?',
    confirm1: 'Saihestu',
    confirm2: 'Saihestu',
  },
  fr: {
    count0: 'Aucune transaction ne sera créée maintenant',
    count1: '1 transaction sera créée',
    count2: '2 transactions seront créées',
    skipped1: '1 occurrence sera ignorée',
    skipped2: '2 occurrences seront ignorées',
    backfill1: 'Ajoute 1 transaction manquée',
    backfill2: 'Ajoute 2 transactions manquées',
    warning1: `1 occurrence sera ignorée à partir du ${FROM}. Aucune transaction ne sera créée pour elle maintenant. Vous pourrez l'ajouter plus tard avec "Futur + passé".`,
    warning2: `2 occurrences seront ignorées à partir du ${FROM}. Aucune transaction ne sera créée pour elles maintenant. Vous pourrez les ajouter plus tard avec "Futur + passé".`,
    title1: 'Ignorer une occurrence ?',
    title2: 'Ignorer des occurrences ?',
    confirm1: "L'ignorer",
    confirm2: 'Les ignorer',
  },
  de: {
    count0: 'Es wird jetzt keine Transaktion erstellt',
    count1: 'Es wird 1 Transaktion erstellt',
    count2: 'Es werden 2 Transaktionen erstellt',
    skipped1: '1 Vorkommen wird übersprungen',
    skipped2: '2 Vorkommen werden übersprungen',
    backfill1: 'Ergänzt 1 verpasste Transaktion',
    backfill2: 'Ergänzt 2 verpasste Transaktionen',
    warning1: `1 Vorkommen wird ab ${FROM} übersprungen. Es werden jetzt keine Transaktionen dafür erstellt. Du kannst es später mit "Zukunft + Vergangenheit" hinzufügen.`,
    warning2: `2 Vorkommen werden ab ${FROM} übersprungen. Es werden jetzt keine Transaktionen dafür erstellt. Du kannst sie später mit "Zukunft + Vergangenheit" hinzufügen.`,
    title1: 'Vorkommen überspringen?',
    title2: 'Vorkommen überspringen?',
    confirm1: 'Überspringen',
    confirm2: 'Überspringen',
  },
  pt: {
    count0: 'Nenhuma transação será criada agora',
    count1: '1 transação será criada',
    count2: '2 transações serão criadas',
    skipped1: '1 ocorrência será ignorada',
    skipped2: '2 ocorrências serão ignoradas',
    backfill1: 'Adiciona 1 transação em falta',
    backfill2: 'Adiciona 2 transações em falta',
    warning1: `1 ocorrência será ignorada a partir de ${FROM}. Nenhuma transação será criada por ela agora. Podes adicioná-la mais tarde com "Futuro + passado".`,
    warning2: `2 ocorrências serão ignoradas a partir de ${FROM}. Nenhuma transação será criada por elas agora. Podes adicioná-las mais tarde com "Futuro + passado".`,
    title1: 'Ignorar ocorrência?',
    title2: 'Ignorar ocorrências?',
    confirm1: 'Ignorar',
    confirm2: 'Ignorar',
  },
  it: {
    count0: 'Nessuna transazione verrà creata ora',
    count1: '1 transazione verrà creata',
    count2: '2 transazioni verranno create',
    skipped1: '1 occorrenza verrà ignorata',
    skipped2: '2 occorrenze verranno ignorate',
    backfill1: 'Aggiunge 1 transazione mancante',
    backfill2: 'Aggiunge 2 transazioni mancanti',
    warning1: `1 occorrenza sarà ignorata a partire dal ${FROM}. Nessuna transazione verrà creata per essa ora. Puoi aggiungerla più tardi con "Futuro + passato".`,
    warning2: `2 occorrenze saranno ignorate a partire dal ${FROM}. Nessuna transazione verrà creata per esse ora. Puoi aggiungerle più tardi con "Futuro + passato".`,
    title1: "Ignorare l'occorrenza?",
    title2: 'Ignorare le occorrenze?',
    confirm1: 'Ignorarla',
    confirm2: 'Ignorarle',
  },
};

describe('recurring copy singular/plural agreement', () => {
  it('covers every supported language', () => {
    expect(Object.keys(EXPECTATIONS).sort()).toEqual(Object.values(LANGUAGES).sort());
  });

  it.each(Object.keys(EXPECTATIONS) as Language[])('%s uses agreeing singular and plural forms', (language) => {
    const labels = tFor(language);
    const expected = EXPECTATIONS[language];

    expect(labels.recurring_info_count(0)).toBe(expected.count0);
    expect(labels.recurring_info_count(1)).toBe(expected.count1);
    expect(labels.recurring_info_count(2)).toBe(expected.count2);
    expect(labels.recurring_info_skipped(1)).toBe(expected.skipped1);
    expect(labels.recurring_info_skipped(2)).toBe(expected.skipped2);
    expect(labels.recurring_info_backfill(1)).toBe(expected.backfill1);
    expect(labels.recurring_info_backfill(2)).toBe(expected.backfill2);
    expect(labels.recurring_skip_warning_message(1, FROM)).toBe(expected.warning1);
    expect(labels.recurring_skip_warning_message(2, FROM)).toBe(expected.warning2);
    expect(labels.recurring_skip_warning_title(1)).toBe(expected.title1);
    expect(labels.recurring_skip_warning_title(2)).toBe(expected.title2);
    expect(labels.recurring_skip_warning_confirm(1)).toBe(expected.confirm1);
    expect(labels.recurring_skip_warning_confirm(2)).toBe(expected.confirm2);
  });
});
