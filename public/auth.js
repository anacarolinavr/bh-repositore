
const API_USUARIOS = "http://localhost:3000/usuarios";

function usuarioLogado() {
    const usuario = sessionStorage.getItem("usuario");

    return usuario ? JSON.parse(usuario) : null;
}

function atualizarMenu() {
    const menu = document.querySelector("#menuPrincipal .navbar-nav");

    if (!menu) return;

    menu.querySelectorAll(".item-autenticacao").forEach(function(item) {
        item.remove();
    });

    const usuario = usuarioLogado();

    if (usuario) {

        if (usuario.admin) {
            adicionarLink(menu, "Cadastrar lugares", "cadastro_itens.html");
        }

        adicionarLink(menu, "Favoritos", "favoritos.html");

        const saudacao = document.createElement("li");
        saudacao.className = "nav-item item-autenticacao";

        saudacao.innerHTML = `
            <span class="nav-link">Olá, ${usuario.nome}</span>
        `;

        menu.appendChild(saudacao);

        const sairItem = document.createElement("li");
        sairItem.className = "nav-item item-autenticacao";

        sairItem.innerHTML = `
            <a class="nav-link" href="#" onclick="sair()">Sair</a>
        `;

        menu.appendChild(sairItem);

    } else {

        adicionarLink(menu, "Entrar", "login.html");
        adicionarLink(menu, "Cadastrar", "cadastro.html");
    }
}

function adicionarLink(menu, texto, endereco) {
    const item = document.createElement("li");
    item.className = "nav-item item-autenticacao";

    const link = document.createElement("a");
    link.className = "nav-link";
    link.href = endereco;
    link.textContent = texto;

    item.appendChild(link);
    menu.appendChild(item);
}

function sair() {
    sessionStorage.removeItem("usuario");
    window.location.href = "index.html";
}

async function fazerLogin(event) {
    event.preventDefault();

    const login = document.getElementById("login").value.trim();
    const senha = document.getElementById("senha").value;
    const mensagem = document.getElementById("mensagem");

    try {
        const resposta = await fetch(API_USUARIOS);

        if (!resposta.ok) {
            throw new Error("Erro ao consultar usuários.");
        }

        const usuarios = await resposta.json();

        const usuario = usuarios.find(function(item) {
            return item.login === login && item.senha === senha;
        });

        if (!usuario) {
            mensagem.textContent = "Login ou senha incorretos.";
            mensagem.className = "alert alert-danger";
            return;
        }

        const dadosSessao = {
            id: usuario.id,
            nome: usuario.nome,
            login: usuario.login,
            email: usuario.email,
            admin: usuario.admin === true
        };

        sessionStorage.setItem("usuario", JSON.stringify(dadosSessao));

        window.location.href = "index.html";

    } catch (erro) {
        mensagem.textContent = "Erro ao conectar com o servidor.";
        mensagem.className = "alert alert-danger";
    }
}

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
        const usuarios = await resposta.json();

        const existente = usuarios.find(function(item) {
            return item.login.toLowerCase() === login.toLowerCase() ||
                item.email.toLowerCase() === email.toLowerCase();
        });

        if (existente) {
            mensagem.textContent = "Login ou e-mail já cadastrado.";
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

        const cadastro = await fetch(API_USUARIOS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoUsuario)
        });

        if (!cadastro.ok) {
            throw new Error("Erro ao cadastrar.");
        }

        mensagem.textContent = "Cadastro realizado! Você já pode entrar.";
        mensagem.className = "alert alert-success";

        document.getElementById("form-cadastro").reset();

    } catch (erro) {
        mensagem.textContent = "Erro ao realizar cadastro.";
        mensagem.className = "alert alert-danger";
    }
}

document.addEventListener("DOMContentLoaded", function() {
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
