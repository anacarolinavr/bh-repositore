
const API_USUARIOS = "http://localhost:3000/usuarios";

// Retorna o usuário que está conectado
function usuarioLogado() {
    const usuario = sessionStorage.getItem("usuario");

    if (usuario) {
        return JSON.parse(usuario);
    }

    return null;
}

// Atualiza o menu de navegação
function atualizarMenu() {
    const menu = document.querySelector(".navbar-nav");

    if (!menu) {
        return;
    }

    // Remove os links de autenticação anteriores
    menu.querySelectorAll(".item-autenticacao").forEach(item => {
        item.remove();
    });

    const usuario = usuarioLogado();

    if (usuario) {
        // Link para identificar o usuário
        const itemUsuario = document.createElement("li");
        itemUsuario.className = "nav-item item-autenticacao";

        const nomeUsuario = document.createElement("span");
        nomeUsuario.className = "nav-link";
        nomeUsuario.textContent = "Olá, " + usuario.nome;

        itemUsuario.appendChild(nomeUsuario);
        menu.appendChild(itemUsuario);

        // Botão de sair
        const itemSair = document.createElement("li");
        itemSair.className = "nav-item item-autenticacao";

        const linkSair = document.createElement("a");
        linkSair.className = "nav-link";
        linkSair.href = "#";
        linkSair.textContent = "Sair";

        linkSair.addEventListener("click", function (event) {
            event.preventDefault();
            sair();
        });

        itemSair.appendChild(linkSair);
        menu.appendChild(itemSair);

    } else {
        // Link para login
        const itemLogin = document.createElement("li");
        itemLogin.className = "nav-item item-autenticacao";

        const linkLogin = document.createElement("a");
        linkLogin.className = "nav-link";
        linkLogin.href = "login.html";
        linkLogin.textContent = "Entrar";

        itemLogin.appendChild(linkLogin);
        menu.appendChild(itemLogin);

        // Link para cadastro
        const itemCadastro = document.createElement("li");
        itemCadastro.className = "nav-item item-autenticacao";

        const linkCadastro = document.createElement("a");
        linkCadastro.className = "nav-link";
        linkCadastro.href = "cadastro.html";
        linkCadastro.textContent = "Cadastrar";

        itemCadastro.appendChild(linkCadastro);
        menu.appendChild(itemCadastro);
    }
}

// Encerra a sessão
function sair() {
    sessionStorage.removeItem("usuario");
    window.location.href = "index.html";
}

// Realiza o login
async function fazerLogin(event) {
    event.preventDefault();

    const login = document.getElementById("login").value.trim();
    const senha = document.getElementById("senha").value;

    const mensagem = document.getElementById("mensagem");

    try {
        const resposta = await fetch(API_USUARIOS);

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os usuários.");
        }

        const usuarios = await resposta.json();

        const usuario = usuarios.find(function (item) {
            return item.login === login && item.senha === senha;
        });

        if (!usuario) {
            mensagem.textContent = "Login ou senha incorretos.";
            mensagem.className = "alert alert-danger";
            return;
        }

        // Guarda os dados do usuário na sessão
        const dadosSessao = {
            id: usuario.id,
            nome: usuario.nome,
            login: usuario.login,
            email: usuario.email,
            admin: usuario.admin
        };

        sessionStorage.setItem("usuario", JSON.stringify(dadosSessao));

        window.location.href = "index.html";

    } catch (erro) {
        mensagem.textContent = "Erro ao conectar com o servidor. Verifique se o JSON Server está funcionando.";
        mensagem.className = "alert alert-danger";
    }
}

// Realiza o cadastro
async function fazerCadastro(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const login = document.getElementById("login").value.trim();
    const senha = document.getElementById("senha").value;

    const mensagem = document.getElementById("mensagem");

    if (!nome || !email || !login || !senha) {
        mensagem.textContent = "Preencha todos os campos.";
        mensagem.className = "alert alert-danger";
        return;
    }

    try {
        const resposta = await fetch(API_USUARIOS);

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os usuários.");
        }

        const usuarios = await resposta.json();

        const usuarioExistente = usuarios.find(function (item) {
            return item.login.toLowerCase() === login.toLowerCase() ||
                item.email.toLowerCase() === email.toLowerCase();
        });

        if (usuarioExistente) {
            mensagem.textContent = "Este login ou e-mail já está cadastrado.";
            mensagem.className = "alert alert-danger";
            return;
        }

        const novoUsuario = {
            nome: nome,
            email: email,
            login: login,
            senha: senha,
            admin: false
        };

        const respostaCadastro = await fetch(API_USUARIOS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoUsuario)
        });

        if (!respostaCadastro.ok) {
            throw new Error("Não foi possível cadastrar o usuário.");
        }

        mensagem.textContent = "Cadastro realizado com sucesso! Você já pode fazer login.";
        mensagem.className = "alert alert-success";

        document.getElementById("form-cadastro").reset();

    } catch (erro) {
        mensagem.textContent = "Erro ao realizar cadastro. Verifique se o JSON Server está funcionando.";
        mensagem.className = "alert alert-danger";
    }
}

// Configura os eventos quando a página é carregada
document.addEventListener("DOMContentLoaded", function () {
    atualizarMenu();

    const formularioLogin = document.getElementById("form-login");

    if (formularioLogin) {
        formularioLogin.addEventListener("submit", fazerLogin);
    }

    const formularioCadastro = document.getElementById("form-cadastro");

    if (formularioCadastro) {
        formularioCadastro.addEventListener("submit", fazerCadastro);
    }
});
