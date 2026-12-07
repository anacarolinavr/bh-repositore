
const API_LUGARES = "http://localhost:3000/lugares";
const API_FAVORITOS = "http://localhost:3000/meusFavoritos";

async function carregarPaginaFavoritos() {
    const lista = document.getElementById("lista-favoritos");
    const usuario = usuarioLogado();

    if (!usuario) {
        lista.innerHTML = `
            <div class="col-12 text-center">
                <h3>Entre para visualizar seus favoritos</h3>

                <p>
                    Faça login ou cadastre-se para salvar
                    seus lugares preferidos.
                </p>

                <a href="login.html" class="btn btn-verde">
                    Logar
                </a>

                <a href="cadastro.html" class="btn btn-outline-success">
                    Cadastre-se
                </a>
            </div>
        `;
        return;
    }

    try {
        const respostaLugares = await fetch(API_LUGARES);

        const respostaFavoritos = await fetch(API_FAVORITOS);

        if (!respostaLugares.ok || !respostaFavoritos.ok) {
            throw new Error("Erro ao consultar dados.");
        }

        const lugares = await respostaLugares.json();
        const favoritos = (await respostaFavoritos.json()).filter(function(item) {
            return String(item.userId) === String(usuario.id);
        });

        const meusFavoritos = lugares.filter(function(lugar) {
            return favoritos.some(function(favorito) {
                return String(favorito.lugarId) === String(lugar.id);
            });
        });

        if (meusFavoritos.length === 0) {
            lista.innerHTML = `
                <div class="col-12 text-center">
                    <h4>Você ainda não possui favoritos.</h4>

                    <p>
                        Explore os lugares e adicione seus preferidos.
                    </p>

                    <a href="index.html#lugares" class="btn btn-verde">
                        Explorar lugares
                    </a>
                </div>
            `;
            return;
        }

        let conteudo = "";

        meusFavoritos.forEach(function(lugar) {
            conteudo += `
                <div class="col">
                    <div class="card h-100">

                        <img src="${lugar.imagem}"
                            class="card-img-top"
                            alt="${lugar.nome}">

                        <div class="card-body">

                            <h5 class="card-title">${lugar.nome}</h5>

                            <p class="card-text">${lugar.descricao}</p>

                            <a href="detalhes.html?id=${lugar.id}"
                                class="btn btn-verde">
                                Ver detalhes
                            </a>

                            <button type="button"
                                class="btn btn-outline-danger mt-2"
                                onclick="removerFavorito('${lugar.id}')">
                                Remover dos favoritos
                            </button>

                        </div>
                    </div>
                </div>
            `;
        });

        lista.innerHTML = conteudo;

    } catch (erro) {
        console.error(erro);
        lista.innerHTML = "<p>Não foi possível carregar os favoritos.</p>";
    }
}

async function removerFavorito(idLugar) {
    const usuario = usuarioLogado();

    if (!usuario) return;

    try {
        const resposta = await fetch(API_FAVORITOS);

        if (!resposta.ok) {
            throw new Error("Erro ao consultar favoritos.");
        }

        const favoritos = (await resposta.json()).filter(function(item) {
            return String(item.userId) === String(usuario.id);
        });

        const favorito = favoritos.find(function(item) {
            return String(item.lugarId) === String(idLugar);
        });

        if (favorito) {
            const exclusao = await fetch(
                API_FAVORITOS + "/" + favorito.id,
                {
                    method: "DELETE"
                }
            );

            if (!exclusao.ok) {
                throw new Error("Não foi possível remover o favorito.");
            }
        }

        carregarPaginaFavoritos();

    } catch (erro) {
        console.error(erro);
        alert("Erro ao remover favorito.");
    }
}

document.addEventListener("DOMContentLoaded", function() {
    carregarPaginaFavoritos();
});
