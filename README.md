# Tiago Scatolini — portfólio

Site estático do portfólio: mapa interativo da trajetória, três capítulos (campo, decisão, sala de aula), espécies com link para os artigos, vídeo do Bett Talks 2025, livros e publicações.

Não precisa de build nem de servidor: são só HTML, CSS, JavaScript e as imagens em `assets/`.

## Estrutura

```
index.html        página inteira (estilos e conteúdo)
js/runtime.js     renderizador pequeno que monta a página e atualiza mapa e fotos
js/site.js        dados do mapa, da linha do tempo e das fotos do topo
assets/           fotos, figuras das espécies e o vídeo (mp4 e webm)
.nojekyll         avisa o GitHub Pages para servir os arquivos como estão
```

## Publicar no GitHub Pages

1. Crie um repositório público no GitHub, por exemplo `tiagoscatolini.github.io` (com esse nome o site fica em `https://tiagoscatolini.github.io`; com outro nome fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO`).
2. Envie todos os arquivos desta pasta para a raiz do repositório, incluindo `.nojekyll`.
   - Pelo navegador: **Add file → Upload files** e arraste o conteúdo da pasta.
   - Pelo terminal:
     ```bash
     git init
     git add .
     git commit -m "Portfólio"
     git branch -M main
     git remote add origin https://github.com/SEU-USUARIO/NOME-DO-REPO.git
     git push -u origin main
     ```
3. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, escolha `main` e a pasta `/ (root)`, e salve.
4. Em um ou dois minutos o endereço aparece no topo da página de Pages.

## Domínio próprio (opcional)

Em **Settings → Pages → Custom domain**, informe o domínio (por exemplo `tiagoscatolini.com.br`) e crie no seu provedor de domínio os registros que o GitHub indicar. Marque **Enforce HTTPS** quando ficar disponível.

## Testar no computador

Abrir o `index.html` direto funciona na maioria dos navegadores. Para testar igual ao servidor:

```bash
python3 -m http.server 8000
```

e abra `http://localhost:8000`.

## Antes de publicar

- Troque `[SEU E-MAIL]` na seção de contato pelo e-mail real (busque por esse texto no `index.html`).
- As fotos de campo são de Adriano Gambarini e estão creditadas; vale ter a autorização dele por escrito.
- As figuras das espécies vêm dos artigos de descrição, com crédito e licença indicados em cada cartão.
