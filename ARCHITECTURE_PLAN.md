Fase 1: Setup e Infraestrutura Base
Tarefa 1.1: Clone, Rebranding e Build. (Fork do repositório, mudança de nomes no package.json, garantir que roda com F5).

Tarefa 1.2: Refatoração do File System de Histórico. Localizar onde o Cline salva o histórico de Tasks (geralmente gerando um ID de task). Modificar a lógica de salvamento/carregamento para suportar o particionamento por diretórios baseados no ID da Persona.

Critério de Aceite: Ao iniciar uma task, os arquivos .json de histórico são salvos em subpastas ou contêm metadados indicando a qual Persona pertencem.

Fase 2: O Cérebro (Gerenciador de Múltiplas Sessões)
Tarefa 2.1: Implementar o SquadManager. Criar uma classe no Extension Host que gerencia a lista de Personas disponíveis e qual é a sessão/instância ativa no momento.

Tarefa 2.2: Modificar a Injeção do System Prompt. Garantir que a instância da classe que se comunica com o LLM injete o comportamento e diretrizes da Persona ativa no System Prompt antes de cada chamada de API.

Tarefa 2.3: Lógica de Pause/Resume. Adicionar lógica para "pausar" a sessão atual e "resumir" outra quando houver troca de contexto, garantindo que eventos de Webviews antigos não vazem para a nova tela.

Critério de Aceite: O Extension Host consegue alternar a referência da "Task atual" sem perder o histórico em memória.

Fase 3: Mission Control UI (React WebView)
Tarefa 3.1: Criar a Tela de Dashboard (Mission Control). Adicionar uma nova rota/view principal no React. Deve listar cards ou botões para as Personas disponíveis (Arquiteto, Frontend, DevOps, etc.).

Tarefa 3.2: Navegação Tabular/Rotas. Implementar a navegação. Ao clicar em uma Persona, a interface de Chat atual do Cline é renderizada, mas populada APENAS com o histórico daquela Persona. Deve haver um botão de "Voltar ao Mission Control" fixado no topo.

Tarefa 3.3: Tematização por Contexto. Adicionar cabeçalho dinâmico no chat ("Você está falando com: [Nome da Persona] - [Cor Temática]").

Critério de Aceite: O usuário consegue ir do Mission Control para o chat do Frontend, ver as mensagens lá, voltar ao Mission Control, entrar no chat do Arquiteto, e ver um histórico completamente diferente.

Fase 4: Sincronização e Estado Global
Tarefa 4.1: Mensageria Frontend-Backend. Atualizar os Message Listeners (webview -> extension) para passar o personaId nas requisições, garantindo que o backend saiba de qual chat partiu o comando.

Tarefa 4.2: Polimento de Loading e Transições. Adicionar spinners ao trocar de persona enquanto o backend carrega o histórico do disco.

Critério de Aceite: Trocas rápidas entre abas não quebram o estado da extensão e não misturam as mensagens na tela.