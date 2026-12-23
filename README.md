# DesCafféinados

Uma dose diária de desmotivação. **By Vitor Caffé**

## Publicação (GitHub Pages)

1. **Settings** → **General** → *Danger Zone* → **Change visibility** → **Public**.
2. **Settings** → **Pages** → *Source*: **Deploy from a branch** → **main** e **/ (root)** → **Save**.

Endereço: https://vitorcaffe.github.io/descaffeinados/

O WhatsApp guarda a prévia antiga por um tempo. Para testar na hora, envie o link com `?v=2` no final.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| index.html | Estrutura da página e informações para Google e redes |
| style.css | Visual e animações |
| script.js | Sorteio, papelzinho do dia, compartilhamento e imagens |
| frases.js | Banco de frases |
| favicon.svg, apple-touch-icon.png | Ícones |
| og-image.png | Imagem que aparece ao compartilhar o link |
| *.woff2 | Fontes (ficam no próprio site, sem serviços externos) |
| licenca-fontes.txt | Licenças das fontes |

## Adicionar frases

Abra `frases.js` no GitHub, clique no lápis e acrescente uma linha dentro da categoria:

```js
"Sua frase nova aqui.",
```

Não esqueça as aspas e a vírgula. Uma categoria nova vira botão automaticamente.

O papelzinho do dia muda à meia-noite (horário de Brasília). Ao adicionar ou remover frases,
a frase do dia pode mudar e a numeração dos papéis também.

## Lista de conferência depois de publicar

Teste no celular, abrindo o link pelo navegador e também por dentro do WhatsApp e do Instagram.

- [ ] O papelzinho abre fechado e revela a frase ao tocar no botão
- [ ] "Tirar outro" traz uma frase diferente
- [ ] O papelzinho do dia é igual em dois aparelhos
- [ ] Cada categoria só sorteia frases dela, e "Todas" volta ao geral
- [ ] O WhatsApp abre com a frase e o endereço
- [ ] "Copiar frase" cola corretamente
- [ ] As duas imagens são geradas e salvas
- [ ] A prévia do link aparece com imagem

## Depois

- **Anúncios:** o espaço `espaco-anuncio` em `index.html` está reservado. Antes de usar o AdSense,
  confira as regras vigentes do Google (aprovação de site em endereço `github.io` não é garantida)
  e as do GitHub Pages sobre uso comercial. Anúncios exigem política de privacidade.
- **Redes sociais:** no rodapé de `index.html`, apague `hidden` e preencha os links.
