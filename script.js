(function () {
  "use strict";

  var banco = window.BANCO_DE_FRASES;
  var categorias = Object.keys(banco);

  // Lista única com todas as frases; o número do papelzinho é a posição na lista.
  var todas = [];
  categorias.forEach(function (categoria) {
    banco[categoria].forEach(function (texto) {
      todas.push({ texto: texto, categoria: categoria, numero: todas.length + 1 });
    });
  });

  var $ = function (id) { return document.getElementById(id); };
  var bilhete = $("bilhete");
  var botaoTirar = $("tirar");
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var escolhida = null;   // categoria selecionada (null = todas)
  var atual = null;       // frase aberta no momento
  var ocupado = false;
  var filas = {};         // um "baralho" embaralhado por categoria

  /* ---------- Sorteio ---------- */

  function embaralhar(lista) {
    for (var i = lista.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var troca = lista[i];
      lista[i] = lista[j];
      lista[j] = troca;
    }
    return lista;
  }

  // Sorteia sem repetir até esgotar as frases do grupo.
  function sortear() {
    var chave = escolhida || "*";
    if (!filas[chave] || !filas[chave].length) {
      filas[chave] = embaralhar(todas.filter(function (f) {
        return !escolhida || f.categoria === escolhida;
      }));
    }
    var fila = filas[chave];
    var frase = fila.pop();
    if (atual && frase === atual && fila.length) {
      fila.unshift(frase);
      frase = fila.pop();
    }
    return frase;
  }

  /* ---------- Papelzinho do dia ---------- */

  // A data segue o horário de Brasília, para ser igual para todos os visitantes.
  function hoje() {
    var partes = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date()).forEach(function (p) { partes[p.type] = p.value; });
    return { ano: +partes.year, mes: +partes.month, dia: +partes.day };
  }

  function mdc(a, b) { return b ? mdc(b, a % b) : a; }

  // Percorre o banco inteiro, pulando entre categorias, antes de repetir.
  function fraseDoDia() {
    var d = hoje();
    var dias = Math.floor(Date.UTC(d.ano, d.mes - 1, d.dia) / 86400000);
    var passo = 37;
    while (mdc(passo, todas.length) !== 1) passo++;
    return todas[(dias * passo) % todas.length];
  }

  /* ---------- Abrir o papelzinho ---------- */

  function preencher(frase, doDia) {
    atual = frase;
    $("frase").textContent = frase.texto;
    $("selo").textContent = (doDia ? "Papelzinho do dia" : "Nº " + String(frase.numero).padStart(3, "0")) +
      " · " + frase.categoria;
    $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(textoParaEnviar());
  }

  function abrir(frase, doDia) {
    if (ocupado) return;
    ocupado = true;
    botaoTirar.disabled = true;

    var estavaAberto = bilhete.classList.contains("aberto");
    bilhete.classList.add("fechando");
    bilhete.classList.remove("aberto");

    setTimeout(function () {
      preencher(frase, doDia);
      bilhete.classList.remove("fechando");
      bilhete.classList.add("balanca");

      setTimeout(function () {
        bilhete.classList.remove("balanca");
        bilhete.classList.add("aberto");
        $("compartilhar").hidden = false;
        botaoTirar.textContent = "Tirar outro papelzinho";
        botaoTirar.disabled = false;
        ocupado = false;
      }, calmo ? 0 : 420);
    }, estavaAberto && !calmo ? 300 : 0);
  }

  function mostrarBilhete() {
    bilhete.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "center" });
  }

  botaoTirar.addEventListener("click", function () { abrir(sortear(), false); });

  $("do-dia").addEventListener("click", function () {
    if (ocupado) return;
    mostrarBilhete();
    abrir(fraseDoDia(), true);
  });

  var d = hoje();
  $("data-hoje").textContent = new Date(d.ano, d.mes - 1, d.dia, 12).toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long"
  });

  /* ---------- Categorias ---------- */

  [null].concat(categorias).forEach(function (categoria) {
    var botao = document.createElement("button");
    botao.type = "button";
    botao.className = "categoria";
    botao.textContent = categoria || "Todas";
    botao.setAttribute("aria-pressed", String(categoria === null));
    botao.addEventListener("click", function () {
      if (ocupado) return;
      escolhida = categoria;
      document.querySelectorAll(".categoria").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === botao));
      });
      $("assunto").textContent = "Assunto: " + (categoria ? categoria.toLowerCase() : "qualquer decepção");
      mostrarBilhete();
      abrir(sortear(), false);
    });
    $("categorias").appendChild(botao);
  });

  /* ---------- Compartilhar e copiar ---------- */

  // Endereço atual do site: funciona em qualquer usuário ou domínio.
  function enderecoDoSite() {
    return location.href.split(/[?#]/)[0].replace(/index\.html$/, "");
  }

  function textoParaEnviar() {
    return "\u201C" + atual.texto + "\u201D\n\nTire seu papelzinho no DesCafféinados:\n" + enderecoDoSite();
  }

  var temporizador;
  function avisar(mensagem) {
    var aviso = $("aviso");
    aviso.textContent = mensagem;
    aviso.classList.add("visivel");
    clearTimeout(temporizador);
    temporizador = setTimeout(function () { aviso.classList.remove("visivel"); }, 2600);
  }

  function copiarAntigo(texto) {
    var campo = document.createElement("textarea");
    campo.value = texto;
    campo.setAttribute("readonly", "");
    campo.style.position = "fixed";
    campo.style.opacity = "0";
    document.body.appendChild(campo);
    campo.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    campo.remove();
    return ok;
  }

  $("copiar").addEventListener("click", function () {
    var texto = atual.texto;
    var deuCerto = function () { avisar("Frase copiada. Use com irresponsabilidade."); };
    var tentarAntigo = function () {
      if (copiarAntigo(texto)) deuCerto();
      else avisar("Não foi possível copiar. Selecione a frase e copie.");
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(deuCerto, tentarAntigo);
    } else {
      tentarAntigo();
    }
  });

  /* ---------- Imagens ---------- */

  function quebrarLinhas(ctx, texto, largura) {
    var linhas = [], linha = "";
    texto.split(" ").forEach(function (palavra) {
      var teste = linha ? linha + " " + palavra : palavra;
      if (linha && ctx.measureText(teste).width > largura) {
        linhas.push(linha);
        linha = palavra;
      } else {
        linha = teste;
      }
    });
    linhas.push(linha);
    return linhas;
  }

  // Manchas e grãos para o aspecto de papel envelhecido.
  function envelhecer(ctx, x, y, w, h, quantidade) {
    ctx.fillStyle = "rgba(92, 56, 28, 0.13)";
    for (var i = 0; i < quantidade; i++) {
      var tamanho = Math.random() * 3 + 1;
      ctx.fillRect(x + Math.random() * (w - 4), y + Math.random() * (h - 4), tamanho, tamanho);
    }
  }

  function desenhar(formato, frase) {
    var W = 1080, H = formato === "stories" ? 1920 : 1080;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");

    ctx.fillStyle = "#2b1a10";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // No Stories, o topo e a base ficam livres para os botões do Instagram.
    var papel = formato === "stories"
      ? { x: 70, y: 500, w: 940, h: 980 }
      : { x: 70, y: 235, w: 940, h: 700 };
    var yLogo = formato === "stories" ? 290 : 100;

    ctx.font = "88px 'Alfa Slab', Georgia, serif";
    ctx.fillStyle = "#f8efd9";
    ctx.fillText("DesCafféinados", W / 2, yLogo);
    ctx.font = "34px 'Maquina', monospace";
    ctx.fillStyle = "#d9bd8c";
    ctx.fillText("Uma dose diária de desmotivação.", W / 2, yLogo + 80);

    // Papel com bordas rasgadas
    ctx.save();
    ctx.translate(W / 2, papel.y + papel.h / 2);
    ctx.rotate(-0.014);
    ctx.translate(-W / 2, -(papel.y + papel.h / 2));
    ctx.beginPath();
    ctx.moveTo(papel.x, papel.y);
    for (var x = papel.x; x <= papel.x + papel.w; x += 20) ctx.lineTo(x, papel.y + Math.random() * 9);
    for (x = papel.x + papel.w; x >= papel.x; x -= 20) ctx.lineTo(x, papel.y + papel.h - Math.random() * 9);
    ctx.closePath();
    var tom = ctx.createLinearGradient(papel.x, papel.y, papel.x + papel.w, papel.y + papel.h);
    tom.addColorStop(0, "#fdf6e3");
    tom.addColorStop(0.55, "#f8efd9");
    tom.addColorStop(1, "#e6d2a6");
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 20;
    ctx.fillStyle = tom;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.clip();
    envelhecer(ctx, papel.x, papel.y, papel.w, papel.h, 2600);

    // Marca de xícara
    ctx.strokeStyle = "rgba(107, 63, 34, 0.13)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(papel.x + papel.w - 90, papel.y + 70, 120, 0.3, 5.8);
    ctx.stroke();

    ctx.fillStyle = "#6b3f22";
    ctx.font = "32px 'Maquina', monospace";
    ctx.textAlign = "left";
    ctx.fillText("Nº " + String(frase.numero).padStart(3, "0") + " · " + frase.categoria, papel.x + 60, papel.y + 70);
    ctx.textAlign = "right";
    ctx.fillText("By Vitor Caffé", papel.x + papel.w - 60, papel.y + papel.h - 65);

    // Frase: diminui a letra até caber
    var tamanho = formato === "stories" ? 78 : 68;
    var areaAltura = papel.h - 260;
    var linhas;
    ctx.textAlign = "center";
    do {
      ctx.font = tamanho + "px 'Maquina', monospace";
      linhas = quebrarLinhas(ctx, frase.texto, papel.w - 140);
      if (linhas.length * tamanho * 1.4 <= areaAltura) break;
      tamanho -= 2;
    } while (tamanho > 30);

    ctx.fillStyle = "#17100b";
    var inicio = papel.y + papel.h / 2 - ((linhas.length - 1) * tamanho * 1.4) / 2;
    linhas.forEach(function (linha, i) {
      ctx.fillText(linha, W / 2, inicio + i * tamanho * 1.4);
    });
    ctx.restore();

    // Endereço do site (só quando publicado)
    if (location.protocol.indexOf("http") === 0) {
      ctx.font = "28px 'Maquina', monospace";
      ctx.fillStyle = "#d9bd8c";
      var endereco = (location.host + location.pathname).replace(/index\.html$/, "").replace(/\/$/, "");
      ctx.fillText(endereco, W / 2, formato === "stories" ? 1610 : 1025, 940);
    }

    return canvas;
  }

  var modal = $("modal");
  var arquivo = null;
  var urlImagem = null;
  var quemAbriu = null;

  function carregarFontes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load("80px 'Alfa Slab'"),
      document.fonts.load("60px 'Maquina'")
    ]).catch(function () {});
  }

  function gerarImagem(formato) {
    var frase = atual;
    quemAbriu = document.activeElement;
    carregarFontes().then(function () {
      desenhar(formato, frase).toBlob(function (blob) {
        if (!blob) { avisar("Não foi possível gerar a imagem. Tente outro navegador."); return; }
        var nome = "descaffeinados-" + formato + "-" + frase.numero + ".png";
        if (urlImagem) URL.revokeObjectURL(urlImagem);
        urlImagem = URL.createObjectURL(blob);
        $("previa").src = urlImagem;
        $("baixar").href = urlImagem;
        $("baixar").download = nome;

        arquivo = null;
        try { arquivo = new File([blob], nome, { type: "image/png" }); } catch (e) { arquivo = null; }
        $("enviar-imagem").hidden = !(arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] }));

        modal.hidden = false;
        document.body.style.overflow = "hidden";
        $("baixar").focus();
      }, "image/png");
    });
  }

  function fecharModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (quemAbriu) quemAbriu.focus();
  }

  document.querySelectorAll("[data-formato]").forEach(function (botao) {
    botao.addEventListener("click", function () { gerarImagem(botao.getAttribute("data-formato")); });
  });
  $("fechar").addEventListener("click", fecharModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) fecharModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) fecharModal(); });
  $("enviar-imagem").addEventListener("click", function () {
    navigator.share({ files: [arquivo] }).catch(function () {});
  });
})();
