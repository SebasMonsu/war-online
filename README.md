# War Online

War online em 3D para 2 a 10 pessoas, com salas por código, voz, objetivos e placar de vitórias.

## Jogar

Dê dois cliques em `jogar.bat` (ou rode `npm start`) e abra http://localhost:3777.

- **Mesma casa ou mesma rede:** os outros abrem o endereço "Na mesma rede" que aparece na janela preta. O microfone não funciona assim, porque o navegador só o libera em `https://` ou em `localhost`.
- **Pela internet:** dê dois cliques em `jogar-online.bat`. Ele cria um link `https://` gratuito pela Cloudflare, que muda a cada vez e vale enquanto a janela estiver aberta. Como o navegador guarda a identidade por endereço, o placar dos amigos recomeça quando o link muda. Precisa do [cloudflared](https://github.com/cloudflare/cloudflared/releases) em `tools/cloudflared/cloudflared.exe`. Para um endereço fixo, serve qualquer hospedagem de Node ou Docker (há um `Dockerfile`). A voz passa pelo próprio servidor, então não é preciso configurar mais nada.

## Regras próprias desta versão

- As Islas Malvinas são de quem tem a Argentina, contam como 1 território e não podem ser atacadas.
- Objetivos abertos por padrão..
- Cada exército é um boneco com espada, todos do mesmo tamanho.
- Com 2 jogadores, os objetivos por quantidade sobem de 24 para 32 e de 18 para 26 territórios.
- Quem cai tem 25 segundos para voltar antes de um robô jogar no lugar, e pode voltar depois. Sair da partida conta como derrota.

## Para mexer

- `game/map.js` territórios, ligações, cores e ritmo (`PACE`, `NOTICE`)
- `game/engine.js` regras; `game/bot.js` robôs; `server.js` salas, chat e voz
- `public/js` tabuleiro 3D, combate, sons e telas
- `npm test` testa regras e servidor; `npm run map` refaz o mapa
- Vitórias ficam em `data/stats.json` (`DATA_DIR` muda a pasta, `PORT` muda a porta)

Mapa: Natural Earth, domínio público.
