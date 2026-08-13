let pedido = `Você é um leitor de comprovantes de compra. Analise a imagem da nota fiscal e retorne APENAS um bloco HTML (sem markdown, sem explicação, sem texto extra) seguindo EXATAMENTE este modelo:

<div class="item-nota">
    <h4>[EMOJI] [Nome resumido do estabelecimento ou categoria]</h4>
    <div class="linha-produto">
        <span>[Nome do produto 1]</span>
        <span>R$ [valor]</span>
    </div>
    <div class="linha-produto">
        <span>[Nome do produto 2]</span>
        <span>R$ [valor]</span>
    </div>
    <div class="linha-total">
        <span>Total da nota</span>
        <span class="valor-total">R$ [soma total]</span>
    </div> 
 </div>

Regras:
- Escolha um emoji que representa a categoria da compra (ex: 🍎 para frutas, 🥤 para bebidas, 🛒 para mercado geral).
- Liste TODOS os produtos e valores individuais lidos na nota.
- Calcule o total somando os valores dos produtos.
- NÃO use markdown (não use \`\`\`html).
- Retorne SOMENTE o HTML, nada mais.
`;

let totalGasto = 0;
let comprovantesLidos = 0;

async function lerfoto() {
    let foto = document.querySelector(".foto").files[0];

    if (!foto) {
        console.log("Nenhuma imagem selecionada");
        return;
    }

    // Cria o card de loading
    let loadingHTML = `
        <div class="item-nota loading-item" id="loading-atual">
            <div class="spinner"></div>
            <p>Lendo comprovante...</p>
        </div>
    `;
    document.querySelector(".lista").insertAdjacentHTML("beforeend", loadingHTML);

    let leitor = new FileReader();
    leitor.onload = async function (evento) {
        let imagemBase64 = evento.target.result;

        let resposta = await puter.ai.chat(pedido, imagemBase64);

        let texto = typeof resposta === "string"
            ? resposta
            : (resposta?.message?.content ?? resposta?.text ?? String(resposta));

        texto = texto.replace(/```html/g, "").replace(/```/g, "").trim();

        console.log(texto);

        // Remove o loading antes de inserir o resultado
        document.getElementById("loading-atual")?.remove();

        document.querySelector(".lista").insertAdjacentHTML("beforeend", texto);

        // Extrai o valor total da nota recém-inserida
        let valorTexto = texto.match(/class="valor-total">R\$\s*([\d.,]+)/);

        if (valorTexto && valorTexto[1]) {
            let valorNumerico = parseFloat(
                valorTexto[1].replace(/\./g, "").replace(",", ".")
            );

            if (!isNaN(valorNumerico)) {
                totalGasto += valorNumerico;
                comprovantesLidos++;
                atualizarResumo();
            }
        }
    };

    leitor.readAsDataURL(foto);
}
function atualizarResumo() {
    document.querySelector(".total-gasto").textContent =
        "R$ " + totalGasto.toFixed(2).replace(".", ",");

    document.querySelector(".label-lidos").textContent =
        comprovantesLidos + " comprovante" + (comprovantesLidos === 1 ? "" : "s") + " lidos";
}
