/**
 * Seletores e rotas reais da Plataforma de Formação FAP (Ambiente de Testes).
 *
 * TODOS os seletores e rotas abaixo foram observado via MCP em 2026-12-21
 * exclusivamente em https://test-fap.softexpe.org.br.
 *
 * Regras de conformidade (CONTEXT.md):
 * - Nunca apontar para ambiente de produção.
 * - Utilizar sempre a terminologia "usuário inscrito" / "usuário matriculado".
 */

/** URL base exclusiva do ambiente de testes (observado via MCP em 2026-12-21). */
export const BASE_URL = 'https://test-fap.softexpe.org.br';

/** Rotas da plataforma (observado via MCP em 2026-12-21). */
export const ROUTES = {
  login: '/entrar',
  // observado via MCP em 2026-12-21 — redirecionamento quando não autenticado
  usersSignIn: '/users/sign_in',
  dashboard: '/dashboard',
  signOut: '/users/sign_out',
  inscriptionCalls: '/inscription_calls',
  inscriptionCallDetail: (callId: number | string) => `/inscription_calls/${callId}`,
  inscriptionsList: (callId: number | string, context: 'call' | 'residence' = 'call') =>
    `/inscription_calls/${callId}/inscriptions?context=${context}`,
  newInscription: (callId: number | string) => `/inscription_calls/${callId}/inscriptions/new`,
  inscriptionDetail: (inscriptionId: number | string) => `/inscriptions/${inscriptionId}`,
  editInscription: (inscriptionId: number | string) => `/inscriptions/${inscriptionId}/edit`,
} as const;

/**
 * Status de matrícula observados no painel #collapse-1 do detalhe da chamada
 * e no card .stat-group-card.group-resume da lista de inscritos
 * (observado via MCP em 2026-12-21).
 */
export const ENROLLMENT_STATUS = {
  waitingRegistration: {
    queryValue: 'waiting_registration',
    label: 'Aguardando Documentação',
    optionLabel: 'Aguardando Documentação',
  },
  waitingSignature: {
    queryValue: 'waiting_signature',
    label: 'Aguardando Assinatura',
    optionLabel: 'Aguardando Assinatura',
  },
  registered: {
    queryValue: 'registered',
    label: 'Matriculados',
    optionLabel: 'Matriculado',
  },
  canceled: {
    queryValue: 'registration_canceled',
    label: 'Matrículas Canceladas',
    optionLabel: 'Matrícula Cancelada',
  },
} as const;

/**
 * Status de classificação no ranking observados no painel #collapse-1
 * e no card .stat-group-card.group-scores da lista de inscritos
 * (observado via MCP em 2026-12-21).
 */
export const CLASSIFICATION_STATUS = {
  classified: {
    queryValue: 'classified',
    label: 'Classificados',
  },
  reserve: {
    queryValue: 'reserve',
    label: 'Em Reserva',
  },
  reproved: {
    queryValue: 'reproved',
    label: 'Reprovados no ranking',
    detailLabel: 'Reprovados',
  },
  unclassified: {
    label: 'Sem classificação',
  },
} as const;

/** Catálogo de seletores reais por tela (observado via MCP em 2026-12-21). */
export const SELECTORS = {
  /** Tela de login (/entrar) — observado via MCP em 2026-12-21. */
  login: {
    form: 'form#new_user',
    // Nota: <label for="E-mail"> não corresponde a id="login-email"; usar #login-email ou getByPlaceholder('Digite o e-mail').
    emailInput: '#login-email',
    emailPlaceholder: 'Digite o e-mail',
    // Nota: <label for="Senha"> não corresponde a id="login-password"; usar #login-password.
    passwordInput: '#login-password',
    submitButtonName: 'Entrar',
    forgotPasswordLinkName: 'Esqueceu a senha?',
  },

  /** Barra lateral e cabeçalho (/dashboard e páginas internas) — observado via MCP em 2026-12-21. */
  navigation: {
    sidebar: 'nav#sidebar',
    sidebarToggle: '#toggle-sidebar-button',
    callsLink: 'nav#sidebar a[href="/inscription_calls"]',
    dashboardLink: 'nav#sidebar a[href="/dashboard"]',
    rolesDropdown: '#dropdownRoles',
    userDropdown: '#dropdownUser',
    signOutLink: 'a[href="/users/sign_out"]',
  },

  /** Listagem de Chamadas de Inscrição (/inscription_calls) — observado via MCP em 2026-12-21. */
  inscriptionCalls: {
    heading: 'Chamadas de Inscrição',
    searchForm: 'form#form_search',
    statusHiddenInput: '#inscription_calls_status_filter',
    statusPlaceholder: 'Selecione um status',
    searchInput: '#input-search',
    searchButton: 'form#form_search button.btn-search-residences',
    understandFlowButton: 'button[data-bs-target="#understandFlowModal"]',
    understandFlowModal: '#understandFlowModal',
    traditionalTab: '#traditional-tab',
    bootcampTab: '#bootcamp-tab',
    tableRows: 'table tbody tr',
    viewCallLink: (id: number | string) => `a.btn-icon[href="/inscription_calls/${id}"]`,
  },

  /** Detalhe da Chamada (/inscription_calls/{id}) — observado via MCP em 2026-12-21. */
  callDetail: {
    statusControlButton: 'button[data-bs-target="#statusControlModal"]',
    statusControlModal: '#statusControlModal',
    verMaisDropdown: 'a#dropdown05',
    inscriptionsDropdownLink: (callId: number | string) =>
      `a.dropdown-item[href="/inscription_calls/${callId}/inscriptions"]`,
    viewInscriptionsListButton: (callId: number | string) =>
      `a[href="/inscription_calls/${callId}/inscriptions"]`,
    infoCollapse: '#collapse-1',
    infoItem: '#collapse-1 .info-item',
    infoLabel: '.info-label',
    infoValue: '.info-value',
  },

  /** Lista de Usuários Inscritos (/inscription_calls/{id}/inscriptions) — observado via MCP em 2026-12-21. */
  inscriptionsList: {
    addInscriptionLink: (callId: number | string) =>
      `a.btn-primary[href="/inscription_calls/${callId}/inscriptions/new"]`,
    callTabLink: 'a.btn-primary-toggle[href*="context=call"]',
    searchForm: 'form#form_search',
    classHiddenInput: '#class_id_filter',
    inscriptionStatusHiddenInput: '#inscription_status_filter',
    searchInput: '#input-search',
    searchButton: 'form#form_search button[type="submit"].btn-search-residences',
    advancedFiltersToggle: 'button.directory-filters-toggle',
    courseHiddenInput: '#course_id_filter',
    courseUnitHiddenInput: '#course_unit_id_filter',
    situationHiddenInput: '#situation_filter',
    classificationHiddenInput: '#classification_status_filter',
    enrollmentStatusHiddenInput: '#enrollment_status_filter',
    surveyCompletionHiddenInput: '#survey_completion_filter',
    summaryProcessCard: '.stat-group-card.group-inscription',
    summaryRankingCard: '.stat-group-card.group-scores',
    summaryMatriculaCard: '.stat-group-card.group-resume',
    statRow: '.stat-row',
    statLabel: '.stat-label',
    statValue: '.stat-value',
    tableRows: 'table tbody tr',
    rowResendEmailAction: 'a.btn-icon[href*="/resend_access_email"]',
    rowViewAction: 'a.btn-icon[aria-label="Visualizar"]',
    rowEditAction: 'a.btn-icon[aria-label="Editar"]',
    rowRemoveAction: 'a.btn-icon[aria-label="Remover"]',
    // Prefixo do modal de confirmação de exclusão por linha — observado via MCP em 2026-12-21
    modalDestroyPrefix: '#modal_destroy_',
    paginationBar: '.residences-pagination-bar',
    paginationTotal: '.residences-pagination-left',
    paginationNav: 'nav[aria-label="Paginação"]',
    paginationText: '.residences-pagination-text',
    paginationPrevName: 'Página anterior',
    paginationNextName: 'Próxima página',
  },

  /** Formulário de Inscrição (novo / edição) — observado via MCP em 2026-12-21. */
  inscriptionForm: {
    newForm: 'form#new_inscription',
    editForm: 'form.edit_inscription',
    name: '#inscription_name',
    useSocialName: '#flexSwitchSocialNameAdmin',
    profilePhoto: '#inscription_profile_photo',
    birthdate: '#inscription_birthdate',
    cpf: '#inscription_cpf',
    rg: '#inscription_rg',
    zipCode: '#inscription_zip_code',
    address: '#inscription_address',
    addressNumber: '#inscription_address_number',
    neighborhood: '#inscription_neighborhood',
    email: '#inscription_email',
    phoneNumber: '#inscription_phone_number',
    highSchoolId: '#inscription_high_school_id',
    highSchoolName: '#inscription_high_school_name',
    familyIncomeUpTo1: '#inscription_family_income_up_to_1',
    familyIncome2To5: '#inscription_family_income_2_to_5',
    familyIncome6To8: '#inscription_family_income_6_to_8',
    familyIncomeMoreThan8: '#inscription_family_income_more_than_8',
    hasDevExperienceTrue: '#inscription_has_dev_experience_true',
    hasDevExperienceFalse: '#inscription_has_dev_experience_false',
    hasComputerInternetTrue: '#inscription_has_computer_and_internet_access_true',
    hasComputerInternetFalse: '#inscription_has_computer_and_internet_access_false',
    cpfWarning: '#inscription_cpf_warning',
    registrationCanceledTrue: '#inscription_is_registration_canceled_true',
    registrationCanceledFalse: '#inscription_is_registration_canceled_false',
    saveButton: 'main button.btn.btn-primary:has-text("Salvar")',
    cancelLink: 'main a.btn.btn-outline-primary:has-text("Cancelar")',
    goToRelocationLink: 'a[href*="/relocations/new"]',
  },

  /** Detalhe do Usuário Inscrito (/inscriptions/{id}) — observado via MCP em 2026-12-21. */
  inscriptionDetail: {
    editButton: 'main a.btn.btn-primary:has-text("Editar")',
    enrollActionButtonName: 'Matricular',
    enrollActionButton: 'button.dropdown-item:has-text("Matricular")',
    manualDocModal: '#manualDocumentUploadModal',
    manualDocTypeSelect: '#inscription_identity_document_type',
    manualDocFileInput: '#manual_document_upload_identity_document',
    confirmConvocacaoModal: '#confirmConvocacaoModal',
    confirmConvocacaoButtonName: 'Confirmar Convocação',
  },

  /** Componente Vue Multiselect reutilizado nos filtros — observado via MCP em 2026-12-21. */
  multiselect: {
    container: '.multiselect[role="combobox"]',
    tags: '.multiselect__tags',
    input: '.multiselect__input',
    listbox: '.multiselect__content[role="listbox"]',
    option: '.multiselect__option',
  },
} as const;
