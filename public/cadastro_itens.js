
const API_LUGARES = "http://localhost:3000/lugares";

let lugaresCadastrados = [];

async function verificarAdministrador() {

    const usuario = usuarioLogado();

    if (!usuario || !usuario.admin) {

        alert("Acesso permitido somente para administradores.");

        window.location.href = "index.html";

        return false;
    }

    return true;
}

async function carregarTabela() {

    try {

        const resposta = await fetch(API_LUGARES);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar lugares.");
        }

        lugaresCadastrados = await resposta.json();

        const tabela = document.getElementById("tabela-lugares");

        let conteudo = "";

        lugaresCadastrados.forEach(function(lugar) {

            conteudo += `
                <tr>

                    <td>${lugar.nome}</td>

                    <td>${lugar.categoria}</td>

                    <td>${lugar.destaque ? "Sim" : "Não"}</td>

                    <td>

                        <button class="btn btn-warning btn-sm"
                            onclick="editarLugar('${lugar.id}')">
                            Editar
                        </button>

                        <button class="btn btn-danger btn-sm"
                            onclick="excluirLugar('${lugar.id}')">
                            Excluir
                        </button>

                    </td>

                </tr>
            `;

        });

        tabela.innerHTML = conteudo;

    } catch (erro) {

        console.error(erro);

        alert("Não foi possível carregar os lugares.");

    }

}

async function salvarLugar(event) {

    event.preventDefault();

    const id = document.getElementById("id-lugar").value;

    const nome = document.getElementById("nome").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const conteudo = document.getElementById("conteudo").value.trim();
    const categoria = document.getElementById("categoria").value.trim();
    const endereco = document.getElementById("endereco").value.trim();
    const melhorEpoca = document.getElementById("melhorEpoca").value.trim();
    const tempoVisita = document.getElementById("tempoVisita").value.trim();
    const imagem = document.getElementById("imagem").value.trim();

    const atracoes = document.getElementById("atracoes").value
        .split(",")
        .map(function(item) {
            return item.trim();
        })
        .filter(function(item) {
            return item !== "";
        });

    const caminhosFotos = document.getElementById("fotos").value
        .split("\n")
        .map(function(item) {
            return item.trim();
        })
        .filter(function(item) {
            return item !== "";
        });

    const fotos = caminhosFotos.map(function(caminho) {

        return {
            imagem: caminho,
            titulo: caminho.split("/").pop()
        };

    });

    const destaque = document.getElementById("destaque").checked;

    const novoLugar = {
        nome: nome,
        descricao: descricao,
        conteudo: conteudo,
        categoria: categoria,
        endereco: endereco,
        melhorEpoca: melhorEpoca,
        tempoVisita: tempoVisita,
        destaque: destaque,
        imagem: imagem,
        fotos: fotos,
        atracoes: atracoes
    };

    try {

        let resposta;

        if (id) {

            resposta = await fetch(API_LUGARES + "/" + id, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(novoLugar)
            });

        } else {

            resposta = await fetch(API_LUGARES, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(novoLugar)
            });

        }

        if (!resposta.ok) {
            throw new Error("Não foi possível salvar o lugar.");
        }

        const mensagem = document.getElementById("mensagem-cadastro");

        mensagem.textContent = id ?
            "Lugar atualizado com sucesso!" :
            "Lugar cadastrado com sucesso!";

        mensagem.className = "alert alert-success";

        limparFormulario();

        await carregarTabela();

    } catch (erro) {

        console.error(erro);

        document.getElementById("mensagem-cadastro").textContent =
            "Erro ao salvar o lugar.";

    }

}

function editarLugar(id) {

    const lugar = lugaresCadastrados.find(function(item) {
        return String(item.id) === String(id);
    });

    if (!lugar) return;

    document.getElementById("id-lugar").value = lugar.id;
    document.getElementById("nome").value = lugar.nome;
    document.getElementById("descricao").value = lugar.descricao;
    document.getElementById("conteudo").value = lugar.conteudo;
    document.getElementById("categoria").value = lugar.categoria;
    document.getElementById("endereco").value = lugar.endereco;
    document.getElementById("melhorEpoca").value = lugar.melhorEpoca;
    document.getElementById("tempoVisita").value = lugar.tempoVisita;
    document.getElementById("imagem").value = lugar.imagem;
    document.getElementById("atracoes").value = lugar.atracoes.join(", ");

    document.getElementById("fotos").value = lugar.fotos
        .map(function(foto) {
            return foto.imagem;
        })
        .join("\n");

    document.getElementById("destaque").checked = lugar.destaque;

    document.getElementById("titulo-formulario").textContent =
        "Editar lugar";

    document.getElementById("form-lugar").scrollIntoView({
        behavior: "smooth"
    });

}

async function excluirLugar(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este lugar?"
    );

    if (!confirmar) return;

    try {

        const resposta = await fetch(API_LUGARES + "/" + id, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            throw new Error("Erro ao excluir lugar.");
        }

        await carregarTabela();

        alert("Lugar excluído com sucesso!");

    } catch (erro) {

        console.error(erro);

        alert("Não foi possível excluir o lugar.");

    }

}

function limparFormulario() {

    document.getElementById("form-lugar").reset();

    document.getElementById("id-lugar").value = "";

    document.getElementById("titulo-formulario").textContent =
        "Cadastrar novo lugar";

}

document.addEventListener("DOMContentLoaded", async function() {

    const autorizado = await verificarAdministrador();

    if (!autorizado) return;

    await carregarTabela();

    document.getElementById("form-lugar")
        .addEventListener("submit", salvarLugar);

    document.getElementById("cancelar-edicao")
        .addEventListener("click", limparFormulario);

});
