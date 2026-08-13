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


async function lerfoto() {
    let foto = document.querySelector(".foto").files[0];

    if (!foto) {
        console.log("Nenhuma imagem selecionada");
        return;
    }

    let leitor = new FileReader();
    leitor.onload = async function (evento) {
        let imagemBase64 = evento.target.result;

        let resposta = await puter.ai.chat(pedido, imagemBase64);

        let texto = typeof resposta === "string"
            ? resposta
            : (resposta?.message?.content ?? resposta?.text ?? String(resposta));

        texto = texto.replace(/```html/g, "").replace(/```/g, "").trim();

        console.log(texto);

        document.querySelector(".lista").insertAdjacentHTML("beforeend", texto);
    };

    leitor.readAsDataURL(foto);
}
