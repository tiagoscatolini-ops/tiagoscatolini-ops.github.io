# tiagoscatolini-ops.github.io

Portfólio profissional de Tiago Scatolini: trajetória em ciências biológicas, ciência política e ciência de dados, com mapa interativo, produção científica e material de imprensa.

Site em produção: https://tiagoscatolini-ops.github.io

## Stack

HTML, CSS e JavaScript nativo, sem framework, bundler ou dependência de build. A página é renderizada por uma pequena camada de template (`js/runtime.js`) que interpreta os placeholders `{{...}}` e os blocos `<sc-for>` / `<sc-if>` usados em `index.html`; os dados e a lógica de interação (mapa, galeria e vídeo) ficam em `js/site.js`.

## Estrutura

```
index.html      marcação e estilos da página
js/runtime.js   camada de template (liga estado, repetição e condicionais ao DOM)
js/site.js      dados do mapa, da linha do tempo, da galeria e os manipuladores de evento
assets/         imagens, figuras de artigos e o vídeo em mp4/webm
.nojekyll       desativa o processamento Jekyll no GitHub Pages
```

## Desenvolvimento local

```
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. Não há etapa de build: qualquer servidor estático funciona.

## Deploy

Publicado via GitHub Pages a partir da branch `main`, pasta raiz (`Settings → Pages`). Qualquer push para `main` atualiza o site em produção em poucos minutos.

## Créditos

- Fotos de campo: Adriano Gambarini.
- Figuras de espécies: reproduzidas dos respectivos artigos de descrição, com crédito e licença indicados em cada cartão.
- Foto da ação de limpeza de praias em Ubatuba: Divulgação/Caiçara Criativo, via g1.

## Licença

Código sob licença MIT. Fotografias, figuras científicas e demais materiais têm seus próprios direitos e créditos, indicados onde aparecem; seu uso fora deste site requer autorização dos respectivos autores.
