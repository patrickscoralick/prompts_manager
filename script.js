// Chave para identificar os dados salvos pela aplicação no navegador
const STORAGE_KEY = "prompts_storage";

//Estado carregar os prompts salvos e exibir
const state = {
	prompts: [],
	selectedID: null,
}


// Seleciona elementos por ID
const elements = {
	promptTitle: document.getElementById('prompt-title'),
	promptContent: document.getElementById('prompt-content'),
	titleWrapper: document.getElementById('title-wrapper'),
	contentWrapper: document.getElementById('content-wrapper'),
    btnOpen: document.getElementById('btn-open'),
    btnCollapse: document.getElementById('btn-collapse'),
    sidebar: document.querySelector('.sidebar'),
	btnSave: document.getElementById('btn-save'),
	list: document.getElementById('prompt-list'),
	search: document.getElementById('search-input'),
};

// Atualiza o estado do wrapper conforme o conteúdo do elemento
function updateEditableWrapperState(element, wrapper) {
	const hasText = element.textContent.trim().length > 0;
    wrapper.classList.toggle("is-empty", !hasText);
}

// Atualiza o estado de todos os elementos editáveis
function updateAllEditableStates() {
	updateEditableWrapperState(elements.promptTitle, elements.titleWrapper);
	updateEditableWrapperState(elements.promptContent, elements.contentWrapper);
}

// Adiciona ouvintes de evento input para atualizar wrappers em tempo real
function attachAllEditableHandlers() {
	elements.promptTitle.addEventListener('input', function () {
		updateEditableWrapperState(elements.promptTitle, elements.titleWrapper);
	});

	elements.promptContent.addEventListener('input', function () {
		updateEditableWrapperState(elements.promptContent, elements.contentWrapper);
	});
}

// Função para abrir a sidebar
function openSidebar() {
	elements.sidebar.style.display = 'flex';
	elements.btnOpen.style.display = 'none';
}

// Função para fechar a sidebar
function closeSidebar() {
	elements.sidebar.style.display = 'none';
	elements.btnOpen.style.display = 'block';
}

function save(){
	const title = elements.promptTitle.textContent.trim(); 
	const content = elements.promptContent.innerHTML.trim();
	const hasContent = elements.promptContent.textContent.trim();

	if(!title || !hasContent){
		alert('Título e Conteúdo NÃO podem estar vazios.');
		return;
	}

	if(state.selectedID){
		//Editando um prompt existente

	} else{
		//Criando um novo prompt
		const newPrompt = {
			id: Date.now().toString(36),
			title,
			content,
		}
		state.prompts.unshift(newPrompt);
		state.selectedId = newPrompt.id;
	}
	renderList(elements.search.value);
	persist();
	alert('Prompt salvo com sucesso!');
}

function persist(){
	try{
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prompts));
	} catch (error){
		console.log("Erro ao salvar no localStorage:", error);
	}
}

function load(){
	try {
		const storage = localStorage.getItem(STORAGE_KEY);
		state.prompts = storage ? JSON.parse(storage) : []; //Estudar um pouco mais sobre os padrões de 'if ternário'.
		state.selectedId = null;
	} catch (error) {
		console.log('Erro ao carregar do localStorage:', error);
	}
}

function createPromptItem(prompt){
	return`
		<li class="prompt-item" data-id="${prompt.id}" data-action="select">
			<div class="prompt-item-content">
				<span class="prompt-item-title">${prompt.title}</span>
				<span class="prompt-item-description">${prompt.content}</span>
			</div>

			<button class="btn-icon" title="Remover" data-action="remove">
				<img src="assets/remove.svg" alt="Remover" class="icon icon-trash" />
			</button>
		</li>
	`
}

function renderList(filterText = ""){
	const filteredPrompts = state.prompts
	.filter((prompt) =>
		prompt.title.toLowerCase().includes(filterText.toLowerCase().trim())
	)
	.map((p) => createPromptItem(p))
	.join("");

	elements.list.innerHTML = filteredPrompts;
}

//Eventos
elements.btnSave.addEventListener("click", save);
elements.search.addEventListener("input", function(event){
	renderList(event.target.value);
});
elements.list.addEventListener('click', function(event){
	const removeBtn = event.target.closest("[data-action='remove']");
	const item = event.target.closest("[data-id]");

	if(!item)
		return;

	const id = item.getAttribute("data-id");

	if(removeBtn){
		state.prompts = state.prompts.filter((p) => p.id !== id);
		renderList(elements.search.value);
		persist();
		return;
	}

	if(event.target.closest("[data-action='select']")){
		const prompt = state.prompts.find((p) => p.id === id);

		if(prompt){
			elements.promptTitle.textContent = prompt.title;
			elements.promptContent.textContent = prompt.content;
			updateAllEditableStates();
		}
	}
});

// Função de inicialização
function init() {
	load();
	renderList("");
	attachAllEditableHandlers();
	updateAllEditableStates(); // Atualiza o estado inicial

	// Inicialmente, mostra a sidebar e esconde o botão de abrir
		elements.sidebar.style.display = 'flex';
		elements.btnOpen.style.display = 'none';

	// Adiciona eventos aos botões de abrir/fechar
		elements.btnOpen.addEventListener('click', openSidebar);
		elements.btnCollapse.addEventListener('click', closeSidebar);
}

// Executa a inicialização ao carregar o script
init();
