
const API = "http://localhost:3000/lugares";
const API_FAVORITOS = "http://localhost:3000/meusFavoritos";

let dados = [];
let favoritosUsuario = [];

async function carregarLugares() {
    try {
        const resposta = await fetch(API);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar lugares.");
        }

        dados = await resposta.json();

        await carregarFavoritos();

        mostrarCards(dados);
        mostrarDestaques();
        mostrarDetalhes();
        mostrarGrafico();

    } catch (erro) {
        console.error(erro);

        const lista = document.getElementById("lista-lugares");

        if (lista) {
            lista.innerHTML = "<p>Não foi possível carregar os lugares.</p>";
        }

        const carrossel = document.getElementById("itens-destaque");

        if (carrossel) {
            carrossel.innerHTML = "<p>Não foi possível carregar os destaques.</p>";
        }
    }
}

async function carregarFavoritos() {
    const usuario = usuarioLogado();

    if (!usuario) {
        favoritosUsuario = [];
        return;
    }

    try {
        const resposta = await fetch(API_FAVORITOS);

        if (!resposta.ok) {
            throw new Error("Erro ao consultar favoritos.");
        }

        favoritosUsuario = (await resposta.json()).filter(function(item) {
            return String(item.userId) === String(usuario.id);
        });

    } catch (erro) {
        console.error("Erro ao carregar favoritos:", erro);
        favoritosUsuario = [];
    }
}

function estaFavoritado(idLugar) {
    return favoritosUsuario.some(function(item) {
        return String(item.lugarId) === String(idLugar);
    });
}

function mostrarOpcoesLogin() {
    let modal = document.getElementById("modal-favorito");

    if (!modal) {
        modal = document.createElement("dialog");
        modal.id = "modal-favorito";
        modal.className = "modal-favorito";

        modal.innerHTML = `
            <div class="modal-favorito-conteudo">
                <h3>Entre para favoritar!</h3>

                <p>
                    Para salvar seus lugares preferidos,
                    você precisa entrar ou criar uma conta.
                </p>

                <div class="modal-favorito-botoes">
                    <button type="button" id="botao-logar">Logar</button>
                    <button type="button" id="botao-cadastrar">Cadastre-se</button>
                    <button type="button" id="botao-cancelar">Cancelar</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    const botaoLogar = document.getElementById("botao-logar");
    const botaoCadastrar = document.getElementById("botao-cadastrar");
    const botaoCancelar = document.getElementById("botao-cancelar");

    botaoLogar.onclick = function() {
        window.location.href = "login.html";
    };

    botaoCadastrar.onclick = function() {
        window.location.href = "cadastro.html";
    };

    botaoCancelar.onclick = function() {
        modal.close();
    };

    if (!modal.open) {
        modal.showModal();
    }
}


async function alternarFavorito(idLugar) {
    const usuario = usuarioLogado();

    if (!usuario) {
        mostrarOpcoesLogin();
        return;
    }

    if (!usuario.id) {
        alert("Não foi possível identificar o usuário. Faça login novamente.");
        return;
    }

    try {
        const respostaConsulta = await fetch(API_FAVORITOS);

        if (!respostaConsulta.ok) {
            throw new Error("Consulta de favoritos: HTTP " + respostaConsulta.status);
        }

        const favoritos = (await respostaConsulta.json()).filter(function(item) {
            return String(item.userId) === String(usuario.id);
        });

        const favorito = favoritos.find(function(item) {
            return String(item.lugarId) === String(idLugar);
        });

        if (favorito) {
            const resposta = await fetch(
                API_FAVORITOS + "/" + favorito.id,
                { method: "DELETE" }
            );

            if (!resposta.ok) {
                throw new Error("Remoção: HTTP " + resposta.status);
            }

        } else {
            const resposta = await fetch(API_FAVORITOS, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: String(usuario.id),
                    lugarId: String(idLugar)
                })
            });

            if (!resposta.ok) {
                const detalhe = await resposta.text();
                throw new Error(
                    "Cadastro: HTTP " + resposta.status + " - " + detalhe
                );
            }
        }

        await carregarFavoritos();

        mostrarCards(dados);
        mostrarDetalhes();

        if (typeof carregarPaginaFavoritos === "function") {
            await carregarPaginaFavoritos();
        }

    } catch (erro) {
        console.error("Erro ao atualizar favorito:", erro);
        alert("Erro ao atualizar favorito: " + erro.message);
    }
}


function botaoFavorito(idLugar) {
    const usuario = usuarioLogado();
    const favorito = usuario && estaFavoritado(idLugar);

    return `
        <button type="button"
            class="botao-favorito ${favorito ? "favoritado" : ""}"
            onclick="alternarFavorito('${idLugar}')"
            aria-label="${favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
            title="${favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}">

            ${favorito ? "♥" : "♡"}

        </button>
    `;
}

function mostrarCards(lugares) {
    const lista = document.getElementById("lista-lugares");

    if (!lista) return;

    if (lugares.length === 0) {
        lista.innerHTML = "<p>Nenhum lugar encontrado.</p>";
        return;
    }

    let cards = "";

    for (let i = 0; i < lugares.length; i++) {
        const lugar = lugares[i];

        cards += `
            <div class="col">

                <div class="card h-100">

                    <div class="card-imagem-container">

                        <img src="${lugar.imagem}"
                            class="card-img-top"
                            alt="${lugar.nome}">

                        ${botaoFavorito(lugar.id)}

                    </div>

                    <div class="card-body">

                        <h5 class="card-title">${lugar.nome}</h5>

                        <p class="card-text">${lugar.descricao}</p>

                        <p class="categoria-lugar">
                            ${lugar.categoria || ""}
                        </p>

                        <a href="detalhes.html?id=${encodeURIComponent(lugar.id)}"
                            class="btn btn-verde">
                            Ver detalhes
                        </a>

                    </div>

                </div>

            </div>
        `;
    }

    lista.innerHTML = cards;
}

function mostrarDestaques() {
    const carrossel = document.getElementById("itens-destaque");

    if (!carrossel) return;

    const destaques = dados.filter(function(item) {
        return item.destaque === true;
    });

    if (destaques.length === 0) {
        carrossel.innerHTML = "<p>Nenhum destaque cadastrado.</p>";
        return;
    }

    let conteudo = "";

    for (let i = 0; i < destaques.length; i++) {
        const lugar = destaques[i];

        conteudo += `
            <div class="carousel-item ${i === 0 ? "active" : ""}">

                <a href="detalhes.html?id=${encodeURIComponent(lugar.id)}">

                    <img src="${lugar.imagem}"
                        class="d-block w-100 imagem-carrossel"
                        alt="${lugar.nome}">

                </a>

                <div class="carousel-caption">

                    <h3>${lugar.nome}</h3>

                    <p>${lugar.descricao}</p>

                    <a href="detalhes.html?id=${encodeURIComponent(lugar.id)}"
                        class="btn btn-light">
                        Conheça o lugar
                    </a>

                </div>

            </div>
        `;
    }

    carrossel.innerHTML = conteudo;

    const elemento = document.getElementById("carrosselDestaques");

    if (elemento && typeof bootstrap !== "undefined") {
        bootstrap.Carousel.getOrCreateInstance(elemento, {
            interval: 5000
        });
    }
}

function pesquisarLugares(event) {
    event.preventDefault();

    const pesquisa = document.getElementById("lugar").value
        .toLowerCase()
        .trim();

    const resultado = dados.filter(function(item) {
        const nome = (item.nome || "").toLowerCase();
        const descricao = (item.descricao || "").toLowerCase();

        return nome.includes(pesquisa) ||
            descricao.includes(pesquisa);
    });

    mostrarCards(resultado);

    document.getElementById("lugares").scrollIntoView({
        behavior: "smooth"
    });
}

function limparPesquisa() {
    document.getElementById("lugar").value = "";

    mostrarCards(dados);
}

function mostrarGrafico() {
    const area = document.getElementById("grafico-categorias");

    if (!area) return;

    const categorias = {};

    dados.forEach(function(item) {
        const categoria = item.categoria || "Outros";

        if (!categorias[categoria]) {
            categorias[categoria] = 0;
        }

        categorias[categoria]++;
    });

    const maiorQuantidade = Math.max(
        ...Object.values(categorias),
        1
    );

    let conteudo = "";

    for (const categoria in categorias) {
        const quantidade = categorias[categoria];

        const porcentagem =
            (quantidade / maiorQuantidade) * 100;

        conteudo += `
            <div class="barra-categoria">

                <div class="barra-informacao">

                    <span>${categoria}</span>

                    <strong>${quantidade}</strong>

                </div>

                <div class="barra-fundo">

                    <div class="barra-preenchida"
                        style="width: ${porcentagem}%">
                    </div>

                </div>

            </div>
        `;
    }

    area.innerHTML = conteudo;
}

function mostrarDetalhes() {
    const area = document.getElementById("detalhe-lugar");

    if (!area) return;

    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    const lugar = dados.find(function(item) {
        return String(item.id) === String(id);
    });

    if (!lugar) {
        area.innerHTML = "<p>Local não encontrado.</p>";
        return;
    }

    const fotosLugar = Array.isArray(lugar.fotos) ? lugar.fotos : [];
    const atracoesLugar = Array.isArray(lugar.atracoes) ? lugar.atracoes : [];

    let fotos = "";

    for (let i = 0; i < fotosLugar.length; i++) {
        fotos += `
            <div class="col">

                <div class="card h-100">

                    <img src="${fotosLugar[i].imagem}"
                        class="card-img-top imagem-galeria"
                        alt="${fotosLugar[i].titulo || lugar.nome}">

                    <div class="card-body">
                        <p class="card-text">
                            ${fotosLugar[i].titulo || ""}
                        </p>
                    </div>

                </div>

            </div>
        `;
    }

    let atracoes = "";

    for (let i = 0; i < atracoesLugar.length; i++) {
        atracoes += `<li>${atracoesLugar[i]}</li>`;
    }

    area.innerHTML = `
        <section class="detalhe-card">

            <img src="${lugar.imagem}"
                class="imagem-principal-detalhe"
                alt="${lugar.nome}">

            <div class="d-flex justify-content-between align-items-center">

                <h1>${lugar.nome}</h1>

                ${botaoFavorito(lugar.id)}

            </div>

            <p>${lugar.conteudo || lugar.descricao || ""}</p>

            <div class="informacoes-lugar">

                <p><strong>Categoria:</strong> ${lugar.categoria || ""}</p>

                <p><strong>Endereço:</strong> ${lugar.endereco || ""}</p>

                <p><strong>Melhor época:</strong> ${lugar.melhorEpoca || ""}</p>

                <p><strong>Tempo recomendado:</strong> ${lugar.tempoVisita || ""}</p>

                <p><strong>Descrição:</strong> ${lugar.descricao || ""}</p>

            </div>

            <h2>Atrações e experiências</h2>

            <ul>${atracoes}</ul>

        </section>

        <section class="galeria">

            <h2>Galeria de fotos</h2>

            <div class="row row-cols-1 row-cols-md-2 g-4">
                ${fotos}
            </div>

        </section>
    `;
}

document.addEventListener("DOMContentLoaded", function() {

    carregarLugares();

    const formulario = document.getElementById("form-pesquisa");

    if (formulario) {
        formulario.addEventListener("submit", pesquisarLugares);
    }

    const limpar = document.getElementById("limpar-pesquisa");

    if (limpar) {
        limpar.addEventListener("click", limparPesquisa);
    }

});
