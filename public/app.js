
const API = "http://localhost:3000/lugares";

let dados = [];

async function carregarLugares() {
    try {
        const resposta = await fetch(API);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os lugares.");
        }

        dados = await resposta.json();

        mostrarCards(dados);
        mostrarDestaques();
        mostrarDetalhes();

    } catch (erro) {
        console.error("Erro:", erro);

        const lista = document.getElementById("lista-lugares");
        const carrossel = document.getElementById("itens-destaque");
        const detalhes = document.getElementById("detalhe-lugar");

        if (lista) {
            lista.innerHTML = "<p>Não foi possível carregar os lugares.</p>";
        }

        if (carrossel) {
            carrossel.innerHTML = "";
        }

        if (detalhes) {
            detalhes.innerHTML = "<p>Não foi possível carregar os detalhes.</p>";
        }
    }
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
        cards += `
            <div class="col">
                <div class="card h-100">
                    <img src="${lugares[i].imagem}"
                         class="card-img-top"
                         alt="${lugares[i].nome}">

                    <div class="card-body">
                        <h5 class="card-title">${lugares[i].nome}</h5>

                        <p class="card-text">${lugares[i].descricao}</p>

                        <a href="detalhes.html?id=${lugares[i].id}"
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
        return item.destaque;
    });

    let conteudo = "";

    for (let i = 0; i < destaques.length; i++) {
        conteudo += `
            <div class="carousel-item ${i === 0 ? "active" : ""}">
                <img src="${destaques[i].imagem}"
                     class="d-block w-100 imagem-carrossel"
                     alt="${destaques[i].nome}">

                <div class="carousel-caption">
                    <h3>${destaques[i].nome}</h3>

                    <p>${destaques[i].descricao}</p>

                    <a href="detalhes.html?id=${destaques[i].id}"
                       class="btn btn-light">
                        Conheça o lugar
                    </a>
                </div>
            </div>
        `;
    }

    carrossel.innerHTML = conteudo;
}

function pesquisarLugares(event) {
    event.preventDefault();

    const pesquisa = document.getElementById("lugar").value
        .toLowerCase()
        .trim();

    const categoria = document.getElementById("tipo").value;

    const resultado = dados.filter(function(item) {
        const correspondePesquisa =
            item.nome.toLowerCase().includes(pesquisa) ||
            item.descricao.toLowerCase().includes(pesquisa);

        const correspondeCategoria =
            categoria === "" || item.categoria === categoria;

        return correspondePesquisa && correspondeCategoria;
    });

    mostrarCards(resultado);
}

function mostrarDetalhes() {
    const area = document.getElementById("detalhe-lugar");

    if (!area) return;

    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    const lugar = dados.find(function(item) {
        return String(item.id) === id;
    });

    if (!lugar) {
        area.innerHTML = "<p>Local não encontrado.</p>";
        return;
    }

    let fotos = "";

    for (let i = 0; i < lugar.fotos.length; i++) {
        fotos += `
            <div class="col">
                <div class="card h-100">
                    <img src="${lugar.fotos[i].imagem}"
                         class="card-img-top imagem-galeria"
                         alt="${lugar.fotos[i].titulo}">

                    <div class="card-body">
                        <p class="card-text">${lugar.fotos[i].titulo}</p>
                    </div>
                </div>
            </div>
        `;
    }

    let atracoes = "";

    for (let i = 0; i < lugar.atracoes.length; i++) {
        atracoes += `<li>${lugar.atracoes[i]}</li>`;
    }

    area.innerHTML = `
        <section class="detalhe-card">
            <img src="${lugar.imagem}"
                 class="imagem-principal-detalhe"
                 alt="${lugar.nome}">

            <h1>${lugar.nome}</h1>

            <p>${lugar.conteudo}</p>

            <div class="informacoes-lugar">
                <p><strong>Categoria:</strong> ${lugar.categoria}</p>

                <p><strong>Endereço:</strong> ${lugar.endereco}</p>

                <p><strong>Melhor época:</strong> ${lugar.melhorEpoca}</p>

                <p><strong>Tempo recomendado:</strong> ${lugar.tempoVisita}</p>

                <p><strong>Descrição:</strong> ${lugar.descricao}</p>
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
});
