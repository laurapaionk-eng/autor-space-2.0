// Dados do usuário atual
let usuarioAtual = null;

// Lista de postagens salvas
let postagens = JSON.parse(localStorage.getItem('postagens')) || [];

// Palavras proibidas (moderação automática)
const palavrasProibidas = [
    "palavrao1", "palavrao2", "ofensa", "xingamento", "conteudoimproprio",
    "violencia", "discriminacao", "racismo", "odio", "ameaca"
];

// Palavras consideradas inadequadas para menores de 18 anos
const palavrasInadequadasIdade = {
    "livre": ["sangue", "morte", "terror", "medo", "violencia"],
    "10+": ["sexo", "droga", "crime", "brutal"],
    "12+": ["nudez", "pornografia", "suicidio", "autolesao"],
    "14+": [],
    "16+": [],
    "18+": []
};

// Faixas etárias em ordem de restrição
const ordemFaixas = ["livre", "10+", "12+", "14+", "16+", "18+"];

// Elementos da página
const modalLogin = document.getElementById('modalLogin');
const btnLogin = document.getElementById('btnLogin');
const btnPerfil = document.getElementById('btnPerfil');
const btnSair = document.getElementById('btnSair');
const nomeUsuario = document.getElementById('nomeUsuario');
const idadeUsuario = document.getElementById('idadeUsuario');
const btnEntrar = document.getElementById('btnEntrar');
const criarPostagem = document.getElementById('criarPostagem');
const listaPostagens = document.getElementById('listaPostagens');
const btnPublicar = document.getElementById('btnPublicar');
const filtroIdade = document.getElementById('filtroIdade');
const filtroGenero = document.getElementById('filtroGenero');
const mensagemValidacao = document.getElementById('mensagemValidacao');
const fecharModal = document.querySelector('.fechar');

// Inicializa tudo ao carregar
document.addEventListener('DOMContentLoaded', () => {
    carregarPostagens();
    configurarEventos();
});

// Configura todos os eventos de clique
function configurarEventos() {
    btnLogin.addEventListener('click', () => modalLogin.style.display = 'block');
    fecharModal.addEventListener('click', () => modalLogin.style.display = 'none');
    btnEntrar.addEventListener('click', fazerLogin);
    btnSair.addEventListener('click', fazerLogout);
    btnPublicar.addEventListener('click', publicarPostagem);
    filtroIdade.addEventListener('change', carregarPostagens);
    filtroGenero.addEventListener('change', carregarPostagens);
}

// Função de Login/Cadastro
function fazerLogin() {
    const nome = nomeUsuario.value.trim();
    const idade = parseInt(idadeUsuario.value);

    if (!nome || !idade || idade < 1) {
        alert("Por favor, preencha seu nome e uma idade válida!");
        return;
    }

    usuarioAtual = { nome, idade };
    modalLogin.style.display = 'none';

    btnLogin.style.display = 'none';
    btnPerfil.style.display = 'inline-block';
    btnSair.style.display = 'inline-block';
    criarPostagem.style.display = 'block';

    carregarPostagens();
}

// Função de Logout
function fazerLogout() {
    usuarioAtual = null;
    btnLogin.style.display = 'inline-block';
    btnPerfil.style.display = 'none';
    btnSair.style.display = 'none';
    criarPostagem.style.display = 'none';
    carregarPostagens();
}

// Verifica se o texto é apropriado para a faixa etária escolhida
function validarConteudo(texto, faixaEscolhida) {
    const textoMinusculo = texto.toLowerCase();
    const indiceEscolhido = ordemFaixas.indexOf(faixaEscolhida);

    // Verifica palavras proibidas em qualquer faixa
    for (const palavra of palavrasProibidas) {
        if (textoMinusculo.includes(palavra)) {
            return { valido: false, mensagem: "❌ Conteúdo contém palavras não permitidas." };
        }
    }

    // Verifica palavras inadequadas para faixas menores
    for (let i = 0; i <= indiceEscolhido; i++) {
        const faixa = ordemFaixas[i];
        const palavras = palavrasInadequadasIdade[faixa] || [];
        for (const palavra of palavras) {
            if (textoMinusculo.includes(palavra)) {
                return { 
                    valido: false, 
                    mensagem: `⚠️ Este conteúdo não é apropriado para a faixa ${faixaEscolhida}. Escolha uma faixa etária superior.` 
                };
            }
        }
    }

    return { valido: true };
}

// Publicar nova postagem
function publicarPostagem() {
    if (!usuarioAtual) return alert("Você precisa entrar primeiro!");

    const texto = document.getElementById('textoPost').value.trim();
    const faixaEtaria = document.getElementById('faixaEtariaPost').value;
    const genero = document.getElementById('generoPost').value;
    const privado = document.getElementById('privadoPost').checked;
    const importante = document.getElementById('importantePost').checked;

    if (!texto) {
        mensagemValidacao.textContent = "Escreva algo antes de publicar!";
        mensagemValidacao.className = "aviso";
        return;
    }

    // Valida conteúdo antes de publicar
    const validacao = validarConteudo(texto, faixaEtaria);
    if (!validacao.valido) {
        mensagemValidacao.textContent = validacao.mensagem;
        mensagemValidacao.className = "aviso";
        return;
    }

    mensagemValidacao.textContent = "";

    // Cria a postagem
    const novaPostagem = {
        id: Date.now(),
        autor: usuarioAtual.nome,
        idadeAutor: usuarioAtual.idade,
        texto,
        faixaEtaria,
        genero,
        privado,
        importante,
        data: new Date().toLocaleString('pt-BR'),
        comentarios: []
    };

    postagens.unshift(novaPostagem);
    salvarPostagens();
    carregarPostagens();

    // Limpa o formulário
    document.getElementById('textoPost').value = "";
    mensagemValidacao.textContent = "✅ Publicado com sucesso!";
    mensagemValidacao.className = "aviso sucesso";

    // Se for importante, avisa que alguém deve interagir
    if (importante) {
        alert("⚠️ Esta postagem foi marcada como IMPORTANTE — recomendamos que alguém interaja em breve!");
    }
}

// Salva no armazenamento local
function salvarPostagens() {
    localStorage.setItem('postagens', JSON.stringify(postagens));
}

// Carrega e exibe postagens com filtros
function carregarPostagens() {
    listaPostagens.innerHTML = "";
    const filtroIdadeValor = filtroIdade.value;
    const filtroGeneroValor = filtroGenero.value;

    let postagensFiltradas = postagens;

    // Filtro por faixa etária
    if (filtroIdadeValor !== "todas") {
        postagensFiltradas = postagensFiltradas.filter(p => p.faixaEtaria === filtroIdadeValor);
    }

    // Filtro por gênero textual
    if (filtroGeneroValor !== "todos") {
        postagensFiltradas = postagensFiltradas.filter(p => p.genero === filtroGeneroValor);
    }

    // Filtro de privacidade: postagens privadas só aparecem para o autor
    postagensFiltradas = postagensFiltradas.filter(p => {
        if (p.privado && usuarioAtual && p.autor !== usuarioAtual.nome) {
            return false;
        }
        return true;
    });

    // Exibe cada postagem
    postagensFiltradas.forEach(post => {
        const div = document.createElement('div');
        div.className = "postagem";

        // Define classe de cor conforme faixa etária
        let classeFaixa = "";
        switch(post.faixaEtaria) {
            case "livre": classeFaixa = "livre"; break;
            case "10+": classeFaixa = "idade10"; break;
            case "12+": classeFaixa = "idade12"; break;
            case "14+": classeFaixa = "idade14"; break;
            case "16+": classeFaixa = "idade16"; break;
            case "18+": classeFaixa = "idade18"; break;
        }

        div.innerHTML = `
            <div class="cabecalho">
                <strong>👤 ${post.autor}</strong>
                <span>📅 ${post.data}</span>
            </div>
            <div>
                <span class="etiqueta ${classeFaixa}">${post.faixaEtaria}</span>
                <span class="etiqueta">${post.genero}</span>
                ${post.privado ? '<span class="etiqueta privada">🔒 Privado</span>' : ''}
                ${post.importante ? '<span class="etiqueta importante">⚠️ Importante</span>' : ''}
            </div>
            <p style="margin:12px 0; white-space:pre-wrap;">${post.texto}</p>
            <div class="comentarios">
                <h4>💬 Comentários (${post.comentarios.length})</h4>
                ${post.comentarios.map(c => `
                    <div class="comentario"><strong>${c.autor}:</strong> ${c.texto}</div>
                `).join('')}
                ${usuarioAtual ? `
                    <div class="area-comentario">
                        <input type="text" placeholder="Escreva um comentário..." id="comentario-${post.id}">
                        <button onclick="adicionarComentario(${post.id})">Enviar</button>
                    </div>
                ` : '<p style="font-size:0.85rem; color:#999;">Entre para comentar</p>'}
            </div>
        `;
        listaPostagens.appendChild(div);
    });
}

// Adiciona e modera comentário
window.adicionarComentario = function(idPostagem) {
    if (!usuarioAtual) return;

    const input = document.getElementById(`comentario-${idPostagem}`);
    const texto = input.value.trim();
    if (!texto) return;

    // Moderação automática
    const textoMinusculo = texto.toLowerCase();
    for (const palavra of palavrasProibidas) {
        if (textoMinusculo.includes(palavra)) {
            alert("🚫 Este comentário foi removido automaticamente por conter conteúdo inadequado.");
            return;
        }
    }

    // Adiciona comentário aprovado
    const post = postagens.find(p => p.id === idPostagem);
    if (post) {
        post.comentarios.push({
            autor: usuarioAtual.nome,
            texto: texto,
            data: new Date().toLocaleString('pt-BR')
        });

        // Se a postagem era importante, avisa que houve interação
        if (post.importante) {
            alert("✅ Postagem importante recebeu interação! Obrigado por responder!");
        }

        salvarPostagens();
        carregarPostagens();
    }
}.
