# Melhores do Ano AV 2026 â€” Festa dos CampeÃµes

ApresentaÃ§Ã£o em slides (HTML) da AssociaÃ§Ã£o Volvo, com fundo animado, vÃ­deo das modalidades e pÃ³dio dos campeÃµes.

## Como apresentar
Abra o `index.html` no Chrome ou Edge (ou pelo link do GitHub Pages).

| Tecla | AÃ§Ã£o |
|---|---|
| â†’ / EspaÃ§o / PageDown | prÃ³ximo slide (funciona com passador de slides) |
| â† / PageUp | slide anterior |
| F | tela cheia |
| P | passar os slides sozinho (o slide do vÃ­deo espera o vÃ­deo terminar) |

## Como editar
- Textos, nomes, fotos e nÃºmeros: `js/data.js`
- Fotos: pasta `img/`
- Logo do rodapÃ©: `img/logo-associacao-volvo.png`
- VÃ­deo das modalidades: `js/video.js` (botÃ£o â€œBaixar vÃ­deoâ€ gera um arquivo .webm)

## Imagens
As fotos das modalidades e eventos (pasta `img/fav`) foram publicadas no site Família AV (familia-av.com). Nos slides de campeões são fotos ilustrativas da modalidade.


## Vinheta da capa
- Vídeo pronto (10 s, Full HD, com som): `vinheta/vinheta-melhores-do-ano-2026.mp4`
- Ver a animação no navegador: `vinheta/index.html` (clique para recomeçar)
- Gerar o vídeo de novo depois de mudar a animação: `python vinheta/gravar.py` e depois `python vinheta/som.py`

## Placa "CAIXA" em loop (para o evento)
- Vídeo de 20 s que se repete sem emenda (fundo da capa + CAIXA em dourado, sem som): `vinheta/placa-caixa-loop.mp4`
- Animação no navegador: `vinheta/placa-caixa.html` (outra palavra: `placa-caixa.html?texto=CAIXAS`)
- Gravar de novo: `python vinheta/gravar.py placa-caixa.html "" placa-caixa-loop.mp4`
