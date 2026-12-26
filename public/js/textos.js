// Textos do jogo: português | espanhol | inglês | francês. Uma linha por frase.
// {0} fica como está (nomes e números); {t0} também é traduzido; {l0} é uma lista separada por vírgulas; {c0} é uma cor; {n0} é só número.
export const TEXTOS = String.raw`
Montando o tabuleiro | Armando el tablero | Setting up the board | Installation du plateau | Das Spielbrett wird aufgebaut
Junte os amigos numa sala, fale no microfone e conquiste o seu objetivo. | Junta a tus amigos en una sala, habla por el micrófono y conquista tu objetivo. | Gather your friends in a room, talk on the mic and conquer your goal. | Réunis tes amis dans un salon, parle au micro et atteins ton objectif. | Hol deine Freunde in einen Raum, sprich ins Mikrofon und erobere dein Ziel.
Seu nome | Tu nombre | Your name | Ton nom | Dein Name
Como os outros vão te ver | Cómo te verán los demás | How others will see you | Comment les autres te verront | So sehen dich die anderen
Sua cor | Tu color | Your color | Ta couleur | Deine Farbe
Criar sala | Crear sala | Create room | Créer un salon | Raum erstellen
ou entre com o código de um amigo | o entra con el código de un amigo | or join with a friend's code | ou entre avec le code d'un ami | oder tritt mit dem Code eines Freundes bei
CÓDIGO | CÓDIGO | CODE | CODE | CODE
Código da sala | Código de la sala | Room code | Code du salon | Raumcode
Entrar | Entrar | Join | Entrer | Beitreten
Aprender a jogar | Aprender a jugar | Learn to play | Apprendre à jouer | Spielen lernen
Todas as regras | Todas las reglas | All the rules | Toutes les règles | Alle Regeln
Idioma | Idioma | Language | Langue | Sprache
Copiar convite | Copiar invitación | Copy invite | Copier l'invitation | Einladung kopieren
Adicionar robô (opcional) | Agregar robot (opcional) | Add bot (optional) | Ajouter un robot (facultatif) | Bot hinzufügen (optional)
Trocar minha cor | Cambiar mi color | Change my color | Changer ma couleur | Meine Farbe ändern
Regras da sala | Reglas de la sala | Room rules | Règles du salon | Raumregeln
Ritmo acelerado, para quem já conhece o jogo | Ritmo rápido, para quien ya conoce el juego | Fast pace, for those who know the game | Rythme rapide, pour ceux qui connaissent le jeu | Schnelles Tempo, für alle, die das Spiel schon kennen
Tempo por jogada | Tiempo por turno | Time per turn | Temps par tour | Zeit pro Zug
1 minuto | 1 minuto | 1 minute | 1 minute | 1 Minute
{n0} minutos | {n0} minutos | {n0} minutes | {n0} minutes | {n0} Minuten
Sem limite | Sin límite | No limit | Sans limite | Ohne Limit
Traduzir | Traducir | Translate | Traduire | Übersetzen
Tradução ligada: tudo o que os outros falarem ou escreverem chega no seu idioma. | Traducción activada: todo lo que los demás digan o escriban llega en tu idioma. | Translation on: everything others say or write reaches you in your language. | Traduction activée : tout ce que les autres disent ou écrivent arrive dans votre langue. | Übersetzung an: Alles, was andere sagen oder schreiben, kommt in deiner Sprache an.
Tradução desligada. | Traducción desactivada. | Translation off. | Traduction désactivée. | Übersetzung aus.
Microfone | Micrófono | Microphone | Micro | Mikrofon
Falando | Hablando | Talking | Tu parles | Spricht
Desligar o microfone | Apagar el micrófono | Turn the microphone off | Couper le micro | Mikrofon ausschalten
Ligar o microfone e falar com a sala | Encender el micrófono y hablar con la sala | Turn on the microphone and talk to the room | Activer le micro et parler au salon | Mikrofon einschalten und mit dem Raum sprechen
Sair | Salir | Leave | Quitter | Verlassen
Começar partida | Empezar partida | Start game | Commencer la partie | Spiel starten
Colocar | Colocar | Place | Placer | Setzen
Atacar | Atacar | Attack | Attaquer | Angreifen
Mover | Mover | Move | Déplacer | Bewegen
Ver a missão de novo | Ver la misión otra vez | See the mission again | Revoir la mission | Mission noch einmal ansehen
Sua missão | Tu misión | Your mission | Ta mission | Deine Mission
Sua missão: {t0}. | Tu misión: {t0}. | Your mission: {t0}. | Ta mission : {t0}. | Deine Mission: {t0}.
Aproximar uma parte do mapa | Acercar una parte del mapa | Zoom to part of the map | Zoomer sur une partie de la carte | Auf einen Teil der Karte zoomen
Cartas | Cartas | Cards | Cartes | Karten
Conversa | Chat | Chat | Discussion | Chat
Ajustes | Ajustes | Settings | Réglages | Einstellungen
Escreva para a sala | Escribe a la sala | Write to the room | Écris au salon | Schreib an den Raum
Mensagem | Mensaje | Message | Message | Nachricht
Enviar | Enviar | Send | Envoyer | Senden
Suas cartas | Tus cartas | Your cards | Tes cartes | Deine Karten
Fechar | Cerrar | Close | Fermer | Schließen
Trocar | Cambiar | Trade | Échanger | Tauschen
Efeitos sonoros | Efectos de sonido | Sound effects | Effets sonores | Soundeffekte
Narrador (“agora é a vez de…”) | Narrador (“ahora le toca a…”) | Narrator (“now it's the turn of…”) | Narrateur (« c'est au tour de… ») | Erzähler („jetzt ist … dran“)
Traduzir a voz e a conversa para o meu idioma | Traducir la voz y el chat a mi idioma | Translate voice and chat into my language | Traduire la voix et la discussion dans ma langue | Stimme und Chat in meine Sprache übersetzen
Ler a tradução em voz alta | Leer la traducción en voz alta | Read the translation aloud | Lire la traduction à voix haute | Übersetzung laut vorlesen
Câmera acompanha as batalhas | La cámara sigue las batallas | Camera follows battles | La caméra suit les batailles | Kamera folgt den Kämpfen
Tremor da câmera na vitória | Temblor de la cámara en la victoria | Camera shake on victory | Secousse de la caméra à la victoire | Kamera wackelt beim Sieg
Atacar até o fim | Atacar hasta el final | Attack to the end | Attaquer jusqu’au bout | Bis zum Ende angreifen
Qualidade gráfica | Calidad gráfica | Graphics quality | Qualité graphique | Grafikqualität
Automática | Automática | Automatic | Automatique | Automatisch
Alta | Alta | High | Haute | Hoch
Média | Media | Medium | Moyenne | Mittel
Baixa | Baja | Low | Basse | Niedrig
Regras | Reglas | Rules | Règles | Regeln
Sair da partida | Salir de la partida | Leave game | Quitter la partie | Spiel verlassen
Pronto | Listo | Done | Terminé | Fertig
Regras do War | Reglas de War | War rules | Règles de War | War-Regeln
Entendi | Entendido | Got it | Compris | Verstanden
Sem conexão. Tentando reconectar… | Sin conexión. Intentando reconectar… | No connection. Trying to reconnect… | Pas de connexion. Nouvelle tentative… | Keine Verbindung. Neuer Versuch…
A conexão caiu. Reconectando… | Se cortó la conexión. Reconectando… | Connection lost. Reconnecting… | Connexion perdue. Reconnexion… | Verbindung verloren. Neu verbinden…
Escreva o seu nome primeiro. | Escribe tu nombre primero. | Write your name first. | Écris d'abord ton nom. | Schreib zuerst deinen Namen.
O código tem 5 letras ou números. | El código tiene 5 letras o números. | The code has 5 letters or numbers. | Le code a 5 lettres ou chiffres. | Der Code hat 5 Buchstaben oder Zahlen.
vitória sua | victoria tuya | win of yours | victoire à toi | Sieg von dir
vitórias suas | victorias tuyas | wins of yours | victoires à toi | Siege von dir
{t0} em {t1} | {t0} en {t1} | {t0} in {t1} | {t0} en {t1} | {t0} in {t1}
Partidas jogadas | Partidas jugadas | Games played | Parties jouées | Gespielte Partien
Aproveitamento | Porcentaje de victorias | Win rate | Taux de victoires | Siegquote
Maior sequência | Mejor racha | Best streak | Meilleure série | Längste Serie
Territórios conquistados | Territorios conquistados | Territories conquered | Territoires conquis | Eroberte Gebiete
Exércitos derrotados | Ejércitos derrotados | Armies defeated | Armées vaincues | Besiegte Armeen
Jogadores eliminados | Jugadores eliminados | Players eliminated | Joueurs éliminés | Ausgeschaltete Spieler
Quem mais venceu | Quién ganó más | Most wins | Plus de victoires | Die meisten Siege
Nome | Nombre | Name | Nom | Name
Vitórias | Victorias | Wins | Victoires | Siege
Partidas | Partidas | Games | Parties | Partien
Ninguém terminou uma partida ainda. A primeira vitória aparece aqui. | Nadie terminó una partida todavía. La primera victoria aparecerá aquí. | Nobody has finished a game yet. The first win will show up here. | Personne n'a encore fini de partie. La première victoire apparaîtra ici. | Noch niemand hat eine Partie beendet. Der erste Sieg erscheint hier.
O jogo está aberto só neste computador. Para chamar amigos de longe, feche-o e abra pelo “jogar-online.bat”. | El juego está abierto solo en esta computadora. Para invitar a amigos de lejos, ciérralo y ábrelo con “jogar-online.bat”. | The game is only open on this computer. To invite friends from afar, close it and open it with “jogar-online.bat”. | Le jeu n'est ouvert que sur cet ordinateur. Pour inviter des amis à distance, ferme-le et ouvre-le avec « jogar-online.bat ». | Das Spiel ist nur auf diesem Computer offen. Um Freunde von weiter weg einzuladen, schließ es und öffne es mit „jogar-online.bat“.
Mande o convite ou o código. Quem entrar aparece aqui na hora. | Manda la invitación o el código. Quien entre aparece aquí al instante. | Send the invite or the code. Whoever joins shows up here right away. | Envoie l'invitation ou le code. Ceux qui entrent apparaissent ici aussitôt. | Schick die Einladung oder den Code. Wer beitritt, erscheint sofort hier.
{0} (você) | {0} (tú) | {0} (you) | {0} (toi) | {0} (du)
você | tú | you | toi | du
Você | Tú | You | Toi | Du
Robô | Robot | Bot | Robot | Bot
robô | robot | bot | robot | Bot
1 vitória | 1 victoria | 1 win | 1 victoire | 1 Sieg
{n0} vitórias | {n0} victorias | {n0} wins | {n0} victoires | {n0} Siege
1 partida | 1 partida | 1 game | 1 partie | 1 Partie
{n0} partidas | {n0} partidas | {n0} games | {n0} parties | {n0} Partien
criou a sala | creó la sala | created the room | a créé le salon | hat den Raum erstellt
assistindo | mirando | watching | spectateur | schaut zu
reconectando | reconectando | reconnecting | reconnexion | verbindet sich neu
Remover | Quitar | Remove | Retirer | Entfernen
Remover {0} | Quitar a {0} | Remove {0} | Retirer {0} | {0} entfernen
Falta pelo menos mais um jogador: chame um amigo ou adicione um robô. | Falta al menos un jugador más: invita a un amigo o agrega un robot. | At least one more player is needed: invite a friend or add a bot. | Il manque au moins un joueur : invite un ami ou ajoute un robot. | Es fehlt noch mindestens ein Spieler: Lade einen Freund ein oder füge einen Bot hinzu.
Esperando quem criou a sala começar a partida. | Esperando a que quien creó la sala empiece la partida. | Waiting for the room's creator to start the game. | En attente du créateur du salon pour commencer la partie. | Warten, bis der Ersteller des Raums das Spiel startet.
Vem jogar War comigo! Código: {0} | ¡Ven a jugar War conmigo! Código: {0} | Come play War with me! Code: {0} | Viens jouer à War avec moi ! Code : {0} | Spiel War mit mir! Code: {0}
Convite copiado. | Invitación copiada. | Invite copied. | Invitation copiée. | Einladung kopiert.
Copie o convite: | Copia la invitación: | Copy the invite: | Copie l'invitation : | Kopiere die Einladung:
Sair da partida? | ¿Salir de la partida? | Leave the game? | Quitter la partie ? | Spiel verlassen?
Continuar jogando | Seguir jugando | Keep playing | Continuer à jouer | Weiterspielen
Um robô joga no seu lugar e conta como derrota. Depois não dá para voltar a esta partida. | Un robot juega en tu lugar y cuenta como derrota. Después no puedes volver a esta partida. | A bot will play for you and it counts as a loss. You can't come back to this game afterwards. | Un robot jouera à ta place et cela compte comme une défaite. Tu ne pourras plus revenir dans cette partie. | Ein Bot spielt für dich weiter und es zählt als Niederlage. Danach kannst du nicht in diese Partie zurück.
Preparando as tropas | Preparando las tropas | Preparing the troops | Préparation des troupes | Die Truppen machen sich bereit
A guerra começou | Empezó la guerra | The war has begun | La guerre a commencé | Der Krieg hat begonnen
Você está assistindo. | Estás mirando. | You are watching. | Tu es spectateur. | Du schaust zu.
Conquiste {t0} e {t1} | Conquista {t0} y {t1} | Conquer {t0} and {t1} | Conquiers {t0} et {t1} | Erobere {t0} und {t1}
Conquiste {0} territórios | Conquista {0} territorios | Conquer {0} territories | Conquiers {0} territoires | Erobere {0} Gebiete
Elimine o {c0} | Elimina al {c0} | Eliminate {c0} | Élimine le {c0} | Schalte {c0} aus
E mais um continente inteiro, qualquer um que você quiser. | Y un continente entero más, el que tú quieras. | Plus one more whole continent, any one you like. | Et un autre continent entier, celui que tu veux. | Und noch einen ganzen Kontinent, egal welchen.
Tome todos os territórios de {0}. | Toma todos los territorios de {0}. | Take all of {0}'s territories. | Prends tous les territoires de {0}. | Nimm alle Gebiete von {0} ein.
Se outro jogador eliminar {0} antes, a sua missão vira conquistar {1} territórios. | Si otro jugador elimina a {0} antes, tu misión pasa a ser conquistar {1} territorios. | If another player eliminates {0} first, your mission becomes conquering {1} territories. | Si un autre joueur élimine {0} avant toi, ta mission devient conquérir {1} territoires. | Schaltet ein anderer Spieler {0} zuerst aus, lautet deine Mission: {1} Gebiete erobern.
Cada um precisa ter pelo menos 2 exércitos. | Cada uno debe tener al menos 2 ejércitos. | Each one needs at least 2 armies. | Chacun doit avoir au moins 2 armées. | Jedes braucht mindestens 2 Armeen.
Podem ser quaisquer territórios do mapa. | Pueden ser cualquier territorio del mapa. | They can be any territories on the map. | N'importe quels territoires de la carte. | Es können beliebige Gebiete auf der Karte sein.
No mapa acima estão os que você já tem. | En el mapa de arriba están los que ya tienes. | The map above shows the ones you already have. | La carte ci-dessus montre ceux que tu as déjà. | Die Karte oben zeigt, welche du schon hast.
Entendi, vamos lá | Entendido, vamos | Got it, let's go | Compris, allons-y | Verstanden, los geht's
Quem cumprir a sua missão primeiro vence. | Gana quien cumpla primero su misión. | Whoever completes their mission first wins. | Le premier à accomplir sa mission gagne. | Wer seine Mission zuerst erfüllt, gewinnt.
Espere a sua vez. | Espera tu turno. | Wait for your turn. | Attends ton tour. | Warte, bis du dran bist.
Espere a batalha terminar. | Espera a que termine la batalla. | Wait for the battle to end. | Attends la fin de la bataille. | Warte, bis der Kampf vorbei ist.
Primeiro escolha quantos exércitos vão ocupar. | Primero elige cuántos ejércitos van a ocupar. | First choose how many armies will occupy. | Choisis d'abord combien d'armées vont occuper. | Wähle zuerst, wie viele Armeen einrücken.
Toque num território seu para colocar exércitos. | Toca un territorio tuyo para colocar ejércitos. | Tap one of your territories to place armies. | Touche un de tes territoires pour placer des armées. | Tippe auf eines deiner Gebiete, um Armeen zu setzen.
Toque num país seu e depois no inimigo que quer atacar. | Toca un país tuyo y después el enemigo que quieres atacar. | Tap one of your countries, then the enemy you want to attack. | Touche un de tes pays, puis l'ennemi à attaquer. | Tippe auf eines deiner Länder und dann auf den Gegner, den du angreifen willst.
Toque num país seu e depois em outro seu. | Toca un país tuyo y después otro tuyo. | Tap one of your countries, then another of yours. | Touche un de tes pays, puis un autre. | Tippe auf eines deiner Länder und dann auf ein anderes.
Você já colocou os seus exércitos nesta jogada. | Ya colocaste tus ejércitos en este turno. | You already placed your armies this turn. | Tu as déjà placé tes armées à ce tour. | Du hast deine Armeen in diesem Zug schon gesetzt.
— Rodada {0}: vez de | — Ronda {0}: turno de | — Round {0}: turn of | — Manche {0} : tour de | — Runde {0}: am Zug ist
Sua vez! War Online | ¡Tu turno! War Online | Your turn! War Online | À toi ! War Online | Du bist dran! War Online
{0}, agora é a sua vez! | ¡{0}, ahora es tu turno! | {0}, it's your turn now! | {0}, c'est ton tour ! | {0}, jetzt bist du dran!
Agora é a vez de {0}. | Ahora es el turno de {0}. | Now it's {0}'s turn. | C'est au tour de {0}. | Jetzt ist {0} dran.
Agora é a sua vez | Ahora es tu turno | It's your turn now | C'est ton tour | Jetzt bist du dran
Vez de {0} | Turno de {0} | {0}'s turn | Tour de {0} | {0} ist dran
Recebe {t0} | Recibe {t0} | Gets {t0} | Reçoit {t0} | Bekommt {t0}
1 exército | 1 ejército | 1 army | 1 armée | 1 Armee
{n0} exércitos | {n0} ejércitos | {n0} armies | {n0} armées | {n0} Armeen
1 território | 1 territorio | 1 territory | 1 territoire | 1 Gebiet
{n0} territórios | {n0} territorios | {n0} territories | {n0} territoires | {n0} Gebiete
1 carta | 1 carta | 1 card | 1 carte | 1 Karte
{n0} cartas | {n0} cartas | {n0} cards | {n0} cartes | {n0} Karten
trocou cartas por {t0}. | cambió cartas por {t0}. | traded cards for {t0}. | a échangé des cartes contre {t0}. | hat Karten getauscht gegen {t0}.
Você trocou cartas | Cambiaste cartas | You traded cards | Tu as échangé des cartes | Du hast Karten getauscht
{0} trocou cartas | {0} cambió cartas | {0} traded cards | {0} a échangé des cartes | {0} hat Karten getauscht
Ganhou {t0} | Ganó {t0} | Got {t0} | A gagné {t0} | {t0} bekommen
Ganhou {t0} e mais 2 em {l1} | Ganó {t0} y 2 más en {l1} | Got {t0} plus 2 more in {l1} | A gagné {t0} et 2 de plus : {l1} | {t0} bekommen, dazu je 2 in {l1}
Estão atacando você! | ¡Te están atacando! | You are under attack! | On t'attaque ! | Du wirst angegriffen!
{0} saiu de {t1} para tomar {t2} | {0} salió de {t1} para tomar {t2} | {0} set out from {t1} to take {t2} | {0} part de {t1} pour prendre {t2} | {0} zieht von {t1} los, um {t2} einzunehmen
atacou {t0} saindo de {t1}: conquistou (perdeu {2}, derrubou {3}). | atacó {t0} desde {t1}: conquistó (perdió {2}, derribó {3}). | attacked {t0} from {t1}: conquered (lost {2}, took down {3}). | a attaqué {t0} depuis {t1} : conquis ({2} perdues, {3} abattues). | griff {t0} von {t1} aus an: erobert (verlor {2}, besiegte {3}).
atacou {t0} saindo de {t1}: não passou (perdeu {2}, derrubou {3}). | atacó {t0} desde {t1}: no pasó (perdió {2}, derribó {3}). | attacked {t0} from {t1}: held off (lost {2}, took down {3}). | a attaqué {t0} depuis {t1} : repoussé ({2} perdues, {3} abattues). | griff {t0} von {t1} aus an: abgewehrt (verlor {2}, besiegte {3}).
Você tomou a Argentina e ficou com as ilhas | Tomaste Argentina y te quedaste con las islas | You took Argentina and got the islands | Tu as pris l'Argentine et gardes les îles | Du hast Argentinien eingenommen und die Inseln bekommen
{0} tomou a Argentina e ficou com as ilhas | {0} tomó Argentina y se quedó con las islas | {0} took Argentina and got the islands | {0} a pris l'Argentine et garde les îles | {0} hat Argentinien eingenommen und die Inseln bekommen
{0} tomou a Argentina e ficou com as Ilhas Malvinas! | ¡{0} tomó Argentina y se quedó con las Islas Malvinas! | {0} took Argentina and got the Malvinas Islands! | {0} a pris l'Argentine et garde les îles Malouines ! | {0} hat Argentinien eingenommen und die Malwinen bekommen!
fica com as Islas Malvinas. | se queda con las Islas Malvinas. | gets the Malvinas Islands. | garde les îles Malouines. | bekommt die Malwinen.
Você domina o continente inteiro: +{1} exércitos por rodada | Dominas el continente entero: +{1} ejércitos por ronda | You control the whole continent: +{1} armies per round | Tu domines tout le continent : +{1} armées par manche | Du beherrschst den ganzen Kontinent: +{1} Armeen pro Runde
{0} domina o continente inteiro: +{1} exércitos por rodada | {0} domina el continente entero: +{1} ejércitos por ronda | {0} controls the whole continent: +{1} armies per round | {0} domine tout le continent : +{1} armées par manche | {0} beherrscht den ganzen Kontinent: +{1} Armeen pro Runde
{0} dominou o continente {t1}! | ¡{0} dominó el continente {t1}! | {0} took over the continent {t1}! | {0} domine le continent {t1} ! | {0} beherrscht jetzt den Kontinent {t1}!
domina {t0}. | domina {t0}. | controls {t0}. | domine {t0}. | beherrscht {t0}.
saiu da guerra, por | quedó fuera de la guerra, por | is out of the war, by | est hors de la guerre, par | ist aus dem Krieg, durch
{0} está fora da guerra. | {0} está fuera de la guerra. | {0} is out of the war. | {0} est hors de la guerre. | {0} ist aus dem Krieg.
Você está fora da guerra | Estás fuera de la guerra | You are out of the war | Tu es hors de la guerre | Du bist aus dem Krieg
{0} está fora da guerra | {0} está fuera de la guerra | {0} is out of the war | {0} est hors de la guerre | {0} ist aus dem Krieg
Por {0}, que ganha {t1} | Por {0}, que gana {t1} | By {0}, who gets {t1} | Par {0}, qui gagne {t1} | Durch {0}, bekommt {t1}
Por {0} | Por {0} | By {0} | Par {0} | Durch {0}
Você ganhou {n0} carta: uma por território conquistado. | Ganaste {n0} carta: una por territorio conquistado. | You earned {n0} card: one per conquered territory. | Tu as gagné {n0} carte : une par territoire conquis. | Du hast {n0} Karte verdient: eine pro erobertem Gebiet.
Você ganhou {n0} cartas: uma por território conquistado. | Ganaste {n0} cartas: una por territorio conquistado. | You earned {n0} cards: one per conquered territory. | Tu as gagné {n0} cartes : une par territoire conquis. | Du hast {n0} Karten verdient: eine pro erobertem Gebiet.
Acabou o tempo de | Se acabó el tiempo de | Time ran out for | Temps écoulé pour | Die Zeit ist um für
Ataque: você | Ataque: tú | Attack: you | Attaque : toi | Angriff: du
Defesa: você | Defensa: tú | Defense: you | Défense : toi | Verteidigung: du
Ataque: {0} | Ataque: {0} | Attack: {0} | Attaque : {0} | Angriff: {0}
Defesa: {0} | Defensa: {0} | Defense: {0} | Défense : {0} | Verteidigung: {0}
Os dados são comparados do maior para o menor. Empate é da defesa. | Los dados se comparan de mayor a menor. El empate es de la defensa. | Dice are compared from highest to lowest. Ties go to the defense. | Les dés sont comparés du plus grand au plus petit. Égalité : la défense gagne. | Die Würfel werden vom höchsten zum niedrigsten verglichen. Bei Gleichstand gewinnt die Verteidigung.
Você conquistou {t0}. Ataque perdeu {1}, defesa perdeu {2}. | Conquistaste {t0}. El ataque perdió {1}, la defensa perdió {2}. | You conquered {t0}. Attack lost {1}, defense lost {2}. | Tu as conquis {t0}. L'attaque perd {1}, la défense perd {2}. | Du hast {t0} erobert. Angriff verlor {1}, Verteidigung verlor {2}.
Você não conseguiu entrar em {t0}. Ataque perdeu {1}, defesa perdeu {2}. | No lograste entrar en {t0}. El ataque perdió {1}, la defensa perdió {2}. | You couldn't get into {t0}. Attack lost {1}, defense lost {2}. | Tu n'as pas pu entrer : {t0}. L'attaque perd {1}, la défense perd {2}. | Du bist nicht nach {t0} gekommen. Angriff verlor {1}, Verteidigung verlor {2}.
{0} conquistou {t1}. Ataque perdeu {2}, defesa perdeu {3}. | {0} conquistó {t1}. El ataque perdió {2}, la defensa perdió {3}. | {0} conquered {t1}. Attack lost {2}, defense lost {3}. | {0} a conquis {t1}. L'attaque perd {2}, la défense perd {3}. | {0} hat {t1} erobert. Angriff verlor {2}, Verteidigung verlor {3}.
{0} não conseguiu entrar em {t1}. Ataque perdeu {2}, defesa perdeu {3}. | {0} no logró entrar en {t1}. El ataque perdió {2}, la defensa perdió {3}. | {0} couldn't get into {t1}. Attack lost {2}, defense lost {3}. | {0} n'a pas pu entrer : {t1}. L'attaque perd {2}, la défense perd {3}. | {0} ist nicht nach {t1} gekommen. Angriff verlor {2}, Verteidigung verlor {3}.
As Malvinas são de quem tem a Argentina. | Las Malvinas son de quien tiene Argentina. | The Malvinas belong to whoever has Argentina. | Les Malouines sont à celui qui a l'Argentine. | Die Malwinen gehören dem, der Argentinien hat.
As Islas Malvinas não podem ser atacadas nem receber exércitos: elas acompanham quem tem a Argentina. | Las Islas Malvinas no pueden ser atacadas ni recibir ejércitos: acompañan a quien tiene Argentina. | The Malvinas Islands can't be attacked or receive armies: they go with whoever has Argentina. | Les îles Malouines ne peuvent être attaquées ni recevoir d'armées : elles suivent celui qui a l'Argentine. | Die Malwinen können weder angegriffen werden noch Armeen bekommen: Sie gehören immer dem, der Argentinien hat.
Coloque exércitos só nos seus territórios. | Coloca ejércitos solo en tus territorios. | Place armies only in your own territories. | Place des armées seulement dans tes territoires. | Setze Armeen nur in deine eigenen Gebiete.
O que falta é bônus de continente: coloque dentro dele. | Lo que falta es el bono de continente: colócalo dentro de él. | What's left is a continent bonus: place it inside that continent. | Il reste le bonus de continent : place-le dans ce continent. | Der Rest ist ein Kontinentbonus: Setze ihn innerhalb des Kontinents.
Você já colocou tudo. | Ya colocaste todo. | You already placed everything. | Tu as tout placé. | Du hast schon alles gesetzt.
{t0} só tem 1 exército. Para atacar são precisos 2. | {t0} solo tiene 1 ejército. Para atacar hacen falta 2. | {t0} only has 1 army. You need 2 to attack. | {t0} n'a qu'une armée. Il en faut 2 pour attaquer. | {t0} hat nur 1 Armee. Zum Angreifen brauchst du 2.
{t0} não faz fronteira com inimigos. | {t0} no limita con enemigos. | {t0} has no enemy neighbors. | {t0} n'a pas d'ennemi voisin. | {t0} grenzt an keine Gegner.
{t0} não alcança {t1}. Siga as linhas amarelas. | {t0} no alcanza {t1}. Sigue las líneas amarillas. | {t0} can't reach {t1}. Follow the yellow lines. | {t0} n'atteint pas {t1}. Suis les lignes jaunes. | {t0} erreicht {t1} nicht. Folge den gelben Linien.
Escolha primeiro um território seu para atacar. | Elige primero un territorio tuyo para atacar. | First choose one of your territories to attack from. | Choisis d'abord un de tes territoires pour attaquer. | Wähle zuerst eines deiner Gebiete für den Angriff.
Desloque só entre territórios seus. | Mueve solo entre territorios tuyos. | Move only between your own territories. | Déplace seulement entre tes territoires. | Bewege nur zwischen deinen eigenen Gebieten.
Aqui não há exércitos livres para deslocar. | Aquí no hay ejércitos libres para mover. | There are no free armies to move here. | Aucune armée libre à déplacer ici. | Hier gibt es keine freien Armeen zum Bewegen.
Com {0}, que tem a Argentina. Conta como 1 território e não pode ser atacada. | Con {0}, que tiene Argentina. Cuenta como 1 territorio y no puede ser atacada. | With {0}, who has Argentina. Counts as 1 territory and can't be attacked. | À {0}, qui a l'Argentine. Compte pour 1 territoire et ne peut être attaqué. | Bei {0}, wo auch Argentinien ist. Zählt als 1 Gebiet und kann nicht angegriffen werden.
{0}, {t1}. {t2}: {3} de {4}, bônus +{5}. Alcança: {l6}. | {0}, {t1}. {t2}: {3} de {4}, bono +{5}. Alcanza: {l6}. | {0}, {t1}. {t2}: {3} of {4}, bonus +{5}. Reaches: {l6}. | {0}, {t1}. {t2} : {3} sur {4}, bonus +{5}. Atteint : {l6}. | {0}, {t1}. {t2}: {3} von {4}, Bonus +{5}. Erreicht: {l6}.
Fim da partida | Fin de la partida | Game over | Fin de la partie | Spielende
Sua vez | Tu turno | Your turn | Ton tour | Du bist dran
Rodada {0} | Ronda {0} | Round {0} | Manche {0} | Runde {0}
Rodada {0}: só colocar exércitos | Ronda {0}: solo colocar ejércitos | Round {0}: only placing armies | Manche {0} : placement seulement | Runde {0}: nur Armeen setzen
Restam {t0} do alvo | Quedan {t0} del objetivo | {t0} of the target left | Il reste {t0} à la cible | Noch {t0} beim Ziel
{0} de {1} territórios | {0} de {1} territorios | {0} of {1} territories | {0} sur {1} territoires | {0} von {1} Gebieten
Mapa todo | Mapa entero | Whole map | Toute la carte | Ganze Karte
Afastar | Alejar | Zoom out | Dézoomer | Herauszoomen
Aproximar | Acercar | Zoom in | Zoomer | Heranzoomen
terr. | terr. | terr. | terr. | Geb.
ex. | ej. | arm. | arm. | Arm.
carta | carta | card | carte | Karte
cartas | cartas | cards | cartes | Karten
Voltar à minha vez | Volver a mi turno | Back to my turn | Revenir à mon tour | Zurück zu meinem Zug
É a sua vez de novo | Es tu turno de nuevo | It's your turn again | C'est de nouveau ton tour | Du bist wieder dran
Continue de onde parou. | Sigue desde donde estabas. | Carry on where you left off. | Reprends là où tu en étais. | Mach da weiter, wo du warst.
{0} voltou à própria vez | {0} volvió a su turno | {0} went back to their turn | {0} a repris son tour | {0} ist zum eigenen Zug zurückgekehrt
voltou à própria vez. | volvió a su turno. | went back to their turn. | a repris son tour. | ist zum eigenen Zug zurückgekehrt.
O próximo jogador ainda não tinha começado. | El siguiente jugador todavía no había empezado. | The next player hadn't started yet. | Le joueur suivant n'avait pas encore commencé. | Der nächste Spieler hatte noch nicht angefangen.
Já não dá para voltar: o próximo jogador começou a jogar. | Ya no puedes volver: el siguiente jugador empezó a jugar. | You can't go back anymore: the next player has started. | Tu ne peux plus revenir : le joueur suivant a commencé. | Zurück geht nicht mehr: Der nächste Spieler hat angefangen.
Terminou sem querer? Aperte “Voltar à minha vez” antes que o próximo jogador faça alguma coisa. | ¿Terminaste sin querer? Aprieta “Volver a mi turno” antes de que el siguiente jugador haga algo. | Ended by mistake? Press “Back to my turn” before the next player does anything. | Terminé par erreur ? Appuie sur « Revenir à mon tour » avant que le joueur suivant ne fasse quelque chose. | Aus Versehen beendet? Drücke „Zurück zu meinem Zug“, bevor der nächste Spieler etwas tut.
Objetivo secreto. | Objetivo secreto. | Secret goal. | Objectif secret. | Geheimes Ziel.
Tem as Islas Malvinas. | Tiene las Islas Malvinas. | Has the Malvinas Islands. | A les îles Malouines. | Hat die Malwinen.
{t0} no total | {t0} en total | {t0} in total | {t0} au total | {t0} insgesamt
Voltar a ouvir | Volver a escuchar | Unmute | Réécouter | Wieder anhören
Silenciar voz | Silenciar voz | Mute voice | Couper la voix | Stimme stummschalten
{0} venceu a partida | {0} ganó la partida | {0} won the game | {0} a gagné la partie | {0} hat die Partie gewonnen
Ver resultado | Ver resultado | See result | Voir le résultat | Ergebnis ansehen
{0} está colocando exércitos | {0} está colocando ejércitos | {0} is placing armies | {0} place ses armées | {0} setzt Armeen
{0} está escolhendo ataques | {0} está eligiendo ataques | {0} is choosing attacks | {0} choisit ses attaques | {0} wählt Angriffe
{0} está deslocando tropas | {0} está moviendo tropas | {0} is moving troops | {0} déplace ses troupes | {0} bewegt Truppen
{0} está jogando | {0} está jugando | {0} is playing | {0} joue | {0} spielt
Espere a sua vez. Enquanto isso, dá para conversar e olhar o mapa. | Espera tu turno. Mientras tanto, puedes charlar y mirar el mapa. | Wait for your turn. Meanwhile you can chat and look at the map. | Attends ton tour. En attendant, tu peux discuter et regarder la carte. | Warte, bis du dran bist. Solange kannst du chatten und die Karte ansehen.
Você está fora, mas pode continuar assistindo. | Estás fuera, pero puedes seguir mirando. | You're out, but you can keep watching. | Tu es éliminé, mais tu peux continuer à regarder. | Du bist raus, kannst aber weiter zuschauen.
Você conquistou {t0}! Quantos exércitos ocupam? | ¡Conquistaste {t0}! ¿Cuántos ejércitos ocupan? | You conquered {t0}! How many armies move in? | Tu as conquis {t0} ! Combien d'armées l'occupent ? | Du hast {t0} erobert! Wie viele Armeen rücken ein?
Jogar os dados | Tirar los dados | Roll the dice | Lancer les dés | Würfeln
Esperando {0} jogar os dados. | Esperando que {0} tire los dados. | Waiting for {0} to roll the dice. | En attente du lancer de {0}. | Warten, bis {0} würfelt.
Os dados estão rolando. | Los dados están rodando. | The dice are rolling. | Les dés roulent. | Die Würfel rollen.
Espere os dados. | Espera los dados. | Wait for the dice. | Attends les dés. | Warte auf die Würfel.
Nesta vez você só pode atacar a partir de {t0}. | En este turno solo puedes atacar desde {t0}. | This turn you can only attack from {t0}. | Ce tour-ci, tu peux attaquer seulement depuis {t0}. | In diesem Zug kannst du nur von {t0} aus angreifen.
Pelo menos 1 fica na origem. Com 2 ou 3 você pode continuar atacando de lá. | Por lo menos 1 se queda en el origen. Con 2 o 3 puedes seguir atacando desde ahí. | At least 1 stays behind. With 2 or 3 you can keep attacking from there. | Au moins 1 reste au départ. Avec 2 ou 3, tu peux continuer à attaquer de là. | Mindestens 1 bleibt zurück. Mit 2 oder 3 kannst du von dort weiter angreifen.
Continuar o ataque a partir de {t0}? | ¿Seguir atacando desde {t0}? | Keep attacking from {t0}? | Continuer l'attaque depuis {t0} ? | Von {t0} aus weiter angreifen?
Toque num país vermelho ligado a ele, ou passe. | Toca un país rojo conectado a él, o pasa. | Tap a red country connected to it, or pass. | Touche un pays rouge relié à lui, ou passe. | Tippe auf ein rotes Land, das damit verbunden ist, oder passe.
O seu ataque terminou. Agora só dá para mover tropas. | Tu ataque terminó. Ahora solo puedes mover tropas. | Your attack is over. Now you can only move troops. | Ton attaque est finie. Tu peux seulement déplacer des troupes. | Dein Angriff ist zu Ende. Jetzt kannst du nur noch Truppen bewegen.
Saindo de {t0} | Saliendo de {t0} | From {t0} | Depuis {t0} | Aus {t0}
Coloque {t0} | Coloca {t0} | Place {t0} | Place {t0} | Setze {t0}
Exércitos colocados | Ejércitos colocados | Armies placed | Armées placées | Armeen gesetzt
{0} onde quiser | {0} donde quieras | {0} anywhere | {0} où tu veux | {0} beliebig
{0} só em {t1} | {0} solo en {t1} | {0} only in {t1} | {0} seulement : {t1} | {0} nur in {t1}
{t0}. Toque num território seu. | {t0}. Toca un territorio tuyo. | {t0}. Tap one of your territories. | {t0}. Touche un de tes territoires. | {t0}. Tippe auf eines deiner Gebiete.
Na primeira rodada ninguém ataca. | En la primera ronda nadie ataca. | Nobody attacks in the first round. | Personne n'attaque à la première manche. | In der ersten Runde greift niemand an.
Aperte Próximo para atacar. | Aprieta Siguiente para atacar. | Press Next to attack. | Appuie sur Suivant pour attaquer. | Drücke Weiter, um anzugreifen.
Exércitos por toque | Ejércitos por toque | Armies per tap | Armées par touche | Armeen pro Tipp
Todos | Todos | All | Toutes | Alle
Desfazer | Deshacer | Undo | Annuler | Rückgängig
Trocar cartas | Cambiar cartas | Trade cards | Échanger des cartes | Karten tauschen
Passar | Pasar | Pass | Passer | Passen
Próximo | Siguiente | Next | Suivant | Weiter
{t0} ({1}) ataca {t2} ({3}) | {t0} ({1}) ataca {t2} ({3}) | {t0} ({1}) attacks {t2} ({3}) | {t0} ({1}) attaque {t2} ({3}) | {t0} ({1}) greift {t2} ({3}) an
Chance de conquistar indo até o fim: {0}%. | Probabilidad de conquistar yendo hasta el final: {0}%. | Chance of conquering if you fight to the end: {0}%. | Chances de conquérir en allant jusqu'au bout : {0} %. | Chance auf Eroberung, wenn du bis zum Ende kämpfst: {0}%.
Chance de conquistar indo até o fim: {0}%. Escolha quantos exércitos lutam. | Probabilidad de conquistar yendo hasta el final: {0}%. Elige cuántos ejércitos luchan. | Chance of conquering if you fight to the end: {0}%. Choose how many armies fight. | Chances de conquérir en allant jusqu'au bout : {0} %. Choisis combien d'armées combattent. | Chance auf Eroberung, wenn du bis zum Ende kämpfst: {0}%. Wähle, wie viele Armeen kämpfen.
{t0} ataca quem? | ¿A quién ataca {t0}? | Who does {t0} attack? | {t0} attaque qui ? | Wen greift {t0} an?
Toque num país vermelho ligado a ele. | Toca un país rojo conectado con él. | Tap a red country connected to it. | Touche un pays rouge relié à lui. | Tippe auf ein rotes Land, das damit verbunden ist.
Com qual país você quer atacar? | ¿Con qué país quieres atacar? | Which country do you want to attack with? | Avec quel pays veux-tu attaquer ? | Mit welchem Land willst du angreifen?
Toque num país seu que esteja piscando, ou passe. | Toca un país tuyo que esté parpadeando, o pasa. | Tap one of your blinking countries, or pass. | Touche un de tes pays qui clignote, ou passe. | Tippe auf eines deiner blinkenden Länder oder passe.
Exércitos no ataque | Ejércitos en el ataque | Armies attacking | Armées à l'attaque | Armeen im Angriff
Atacar com {t0} | Atacar con {t0} | Attack with {t0} | Attaquer avec {t0} | Angreifen mit {t0}
De {t0} para {t1} | De {t0} a {t1} | From {t0} to {t1} | De {t0} vers {t1} | Von {t0} nach {t1}
Quantos exércitos | Cuántos ejércitos | How many armies | Combien d'armées | Wie viele Armeen
Cancelar | Cancelar | Cancel | Annuler | Abbrechen
Mover de {t0} para onde? | ¿Mover de {t0} a dónde? | Move from {t0} to where? | Déplacer de {t0} vers où ? | Von {t0} wohin bewegen?
Quer mover tropas antes de terminar? | ¿Quieres mover tropas antes de terminar? | Move troops before you finish? | Déplacer des troupes avant de finir ? | Willst du vor dem Ende noch Truppen bewegen?
Toque em qualquer país seu, em verde. Os de longe vão de barco. | Toca cualquier país tuyo, en verde. Los de lejos van en barco. | Tap any of your countries, in green. Far ones go by ship. | Touche n'importe lequel de tes pays, en vert. Les plus loin y vont en bateau. | Tippe auf ein beliebiges eigenes Land, grün markiert. In ferne Länder geht es per Schiff.
Toque num território seu e depois em outro seu, mesmo de outro continente. Se não quiser, termine a vez. | Toca un territorio tuyo y después otro tuyo, aunque sea de otro continente. Si no quieres, termina el turno. | Tap one of your territories, then another of yours, even on another continent. Otherwise, end your turn. | Touche un de tes territoires, puis un autre, même sur un autre continent. Sinon, termine ton tour. | Tippe auf eines deiner Gebiete und dann auf ein anderes, auch auf einem anderen Kontinent. Sonst beende deinen Zug.
Terminar a vez | Terminar el turno | End turn | Finir le tour | Zug beenden
Faltam 30 segundos para a sua vez acabar. | Faltan 30 segundos para que termine tu turno. | 30 seconds left in your turn. | Il reste 30 secondes à ton tour. | Noch 30 Sekunden in deinem Zug.
Junte 3 figuras iguais ou 3 diferentes para receber {t0}. Se o território da carta for seu, ele ganha mais 2. | Junta 3 figuras iguales o 3 diferentes para recibir {t0}. Si el territorio de la carta es tuyo, gana 2 más. | Collect 3 matching or 3 different shapes to get {t0}. If you own the card's territory, it gets 2 more. | Réunis 3 figures identiques ou 3 différentes pour recevoir {t0}. Si le territoire de la carte est à toi, il gagne 2 de plus. | Sammle 3 gleiche oder 3 verschiedene Figuren und du bekommst {t0}. Gehört dir das Gebiet der Karte, bekommt es 2 mehr.
Junte 3 figuras iguais ou 3 diferentes para receber {t0}. Se o território da carta for seu, ele ganha mais 2. A troca é feita no começo da sua jogada. | Junta 3 figuras iguales o 3 diferentes para recibir {t0}. Si el territorio de la carta es tuyo, gana 2 más. El cambio se hace al comienzo de tu turno. | Collect 3 matching or 3 different shapes to get {t0}. If you own the card's territory, it gets 2 more. You trade at the start of your turn. | Réunis 3 figures identiques ou 3 différentes pour recevoir {t0}. Si le territoire de la carte est à toi, il gagne 2 de plus. L'échange se fait au début de ton tour. | Sammle 3 gleiche oder 3 verschiedene Figuren und du bekommst {t0}. Gehört dir das Gebiet der Karte, bekommt es 2 mehr. Getauscht wird am Anfang deines Zuges.
Cada território que você conquistar na sua jogada vale uma carta. | Cada territorio que conquistes en tu turno vale una carta. | Every territory you conquer on your turn is worth one card. | Chaque territoire conquis à ton tour vaut une carte. | Jedes Gebiet, das du in deinem Zug eroberst, bringt eine Karte.
Coringa | Comodín | Wild card | Joker | Joker
Trocar por {t0} | Cambiar por {t0} | Trade for {t0} | Échanger contre {t0} | Tauschen gegen {t0}
Vitória! Você cumpriu o seu objetivo! | ¡Victoria! ¡Cumpliste tu objetivo! | Victory! You completed your goal! | Victoire ! Tu as atteint ton objectif ! | Sieg! Du hast dein Ziel erfüllt!
{0} venceu a guerra! | ¡{0} ganó la guerra! | {0} won the war! | {0} a gagné la guerre ! | {0} hat den Krieg gewonnen!
Você venceu! | ¡Ganaste! | You won! | Tu as gagné ! | Du hast gewonnen!
{0} venceu | {0} ganó | {0} won | {0} a gagné | {0} hat gewonnen
Jogador | Jugador | Player | Joueur | Spieler
Territórios | Territorios | Territories | Territoires | Gebiete
Conquistas | Conquistas | Conquests | Conquêtes | Eroberungen
Eliminou | Eliminó | Eliminated | Éliminés | Ausgeschaltet
Ver o mapa | Ver el mapa | See the map | Voir la carte | Karte ansehen
Jogar de novo | Jugar otra vez | Play again | Rejouer | Noch einmal spielen
Objetivo | Objetivo | Goal | Objectif | Ziel
Cada jogador recebe um objetivo. Só ele pode ver o seu, e quem cumprir primeiro vence. No fim da partida aparecem todos. | Cada jugador recibe un objetivo. Solo él puede ver el suyo, y gana quien lo cumpla primero. Al final de la partida aparecen todos. | Each player gets a goal. Only they can see it, and whoever completes theirs first wins. They are all shown when the game ends. | Chaque joueur reçoit un objectif. Lui seul peut le voir, et le premier à l'accomplir gagne. Tous sont montrés à la fin de la partie. | Jeder Spieler bekommt ein Ziel. Nur er kann es sehen, und wer seines zuerst erfüllt, gewinnt. Am Ende der Partie werden alle gezeigt.
Colocar: você recebe metade dos seus territórios em exércitos, no mínimo 3, mais o bônus dos continentes que dominar. Na primeira rodada só se colocam exércitos. Começa quem vem depois do último a receber território no sorteio. | Colocar: recibes la mitad de tus territorios en ejércitos, mínimo 3, más el bono de los continentes que domines. En la primera ronda solo se colocan ejércitos. Empieza quien sigue al último que recibió territorio en el sorteo. | Place: you get armies equal to half your territories, at least 3, plus the bonus for continents you control. The first round is only for placing. The player after the last one dealt a territory starts. | Placer : tu reçois en armées la moitié de tes territoires, 3 au minimum, plus le bonus des continents que tu domines. À la première manche, on ne fait que placer. Commence le joueur qui suit le dernier à avoir reçu un territoire au tirage. | Setzen: Du bekommst halb so viele Armeen, wie du Gebiete hast, mindestens 3, plus den Bonus der Kontinente, die du beherrschst. In der ersten Runde werden nur Armeen gesetzt. Es beginnt, wer nach dem Spieler kommt, der zuletzt ein Gebiet erhalten hat.
Atacar: escolha um território seu com 2 ou mais exércitos e depois um inimigo ligado a ele por uma linha. Um exército sempre fica. Cada lado joga até 3 dados, comparados do maior para o menor. Empate é da defesa. Você escolhe se ataca com 1, 2 ou 3 exércitos. Ao conquistar, leva até 3 para lá e deixa pelo menos 1 na origem. Em cada vez há uma só linha de ataque: depois de conquistar, você só continua a partir do país novo, então com 3 seguem no máximo 2 e depois 1. Quando o ataque termina, só dá para mover. | Atacar: elige un territorio tuyo con 2 o más ejércitos y después un enemigo conectado a él por una línea. Un ejército siempre se queda. Cada lado tira hasta 3 dados, comparados de mayor a menor. El empate es de la defensa. Eliges si atacas con 1, 2 o 3 ejércitos. Al conquistar, llevas hasta 3 y dejas por lo menos 1 en el origen. En cada turno hay una sola línea de ataque: después de conquistar, solo sigues desde el país nuevo, así que con 3 avanzan como máximo 2 y después 1. Cuando el ataque termina, solo puedes mover. | Attack: choose one of your territories with 2 or more armies, then an enemy connected to it by a line. One army always stays. Each side rolls up to 3 dice, compared from highest to lowest. Ties go to the defense. You choose to attack with 1, 2 or 3 armies. When you conquer, take up to 3 there and leave at least 1 behind. Each turn has a single line of attack: after conquering, you only continue from the new country, so with 3 at most 2 go on, then 1. When the attack ends, you can only move. | Attaquer : choisis un de tes territoires avec 2 armées ou plus, puis un ennemi relié par une ligne. Une armée reste toujours. Chaque camp lance jusqu'à 3 dés, comparés du plus grand au plus petit. Égalité : la défense gagne. Tu attaques avec 1, 2 ou 3 armées. En cas de conquête, tu y amènes jusqu'à 3 armées et en laisses au moins 1 au départ. Chaque tour n'a qu'une seule ligne d'attaque : après une conquête, tu continues seulement depuis le nouveau pays, donc avec 3, 2 au plus avancent, puis 1. Quand l'attaque est finie, tu peux seulement déplacer. | Angreifen: Wähle eines deiner Gebiete mit 2 oder mehr Armeen und dann einen Gegner, der durch eine Linie damit verbunden ist. Eine Armee bleibt immer zurück. Jede Seite wirft bis zu 3 Würfel, verglichen vom höchsten zum niedrigsten. Bei Gleichstand gewinnt die Verteidigung. Du entscheidest, ob du mit 1, 2 oder 3 Armeen angreifst. Nach einer Eroberung rücken bis zu 3 ein und mindestens 1 bleibt zurück. Pro Zug gibt es nur eine Angriffslinie: Nach einer Eroberung geht es nur vom neuen Land weiter, mit 3 also höchstens 2 und dann 1. Ist der Angriff zu Ende, kannst du nur noch bewegen.
Mover: leve tropas entre quaisquer territórios seus, até de um continente a outro. Cada exército anda uma vez. | Mover: lleva tropas entre cualquiera de tus territorios, incluso de un continente a otro. Cada ejército se mueve una vez. | Move: take troops between any of your territories, even from one continent to another. Each army moves once. | Déplacer : mène des troupes entre tous tes territoires, même d'un continent à l'autre. Chaque armée bouge une fois. | Bewegen: Bring Truppen zwischen beliebigen eigenen Gebieten hin und her, auch von Kontinent zu Kontinent. Jede Armee bewegt sich einmal.
Bonecos | Soldados | Soldiers | Soldats | Figuren
Cada boneco vale 1 exército e todos têm o mesmo tamanho. O número mostra quantos há no território. | Cada soldado vale 1 ejército y todos tienen el mismo tamaño. El número muestra cuántos hay en el territorio. | Each soldier is 1 army and they're all the same size. The number shows how many are in the territory. | Chaque soldat vaut 1 armée et tous ont la même taille. Le nombre indique combien il y en a dans le territoire. | Jede Figur ist 1 Armee und alle sind gleich groß. Die Zahl zeigt, wie viele im Gebiet stehen.
Islas Malvinas | Islas Malvinas | Malvinas Islands | Îles Malouines | Malwinen
São de quem tem a Argentina e contam como 1 território a mais. Ninguém pode atacá-las: para ficar com elas, tome a Argentina. | Son de quien tiene Argentina y cuentan como 1 territorio más. Nadie puede atacarlas: para quedarte con ellas, toma Argentina. | They belong to whoever has Argentina and count as 1 extra territory. Nobody can attack them: to get them, take Argentina. | Elles sont à celui qui a l'Argentine et comptent pour 1 territoire de plus. Personne ne peut les attaquer : pour les avoir, prends l'Argentine. | Sie gehören dem, der Argentinien hat, und zählen als 1 Gebiet extra. Niemand kann sie angreifen: Um sie zu bekommen, nimm Argentinien ein.
São de quem tem a Argentina e contam como 1 território a mais. Ninguém pode atacá-las: para ficar com elas, conquiste a Argentina. | Son de quien tiene Argentina y cuentan como 1 territorio más. Nadie puede atacarlas: para quedarte con ellas, conquista Argentina. | They belong to whoever has Argentina and count as 1 extra territory. Nobody can attack them: to get them, conquer Argentina. | Elles sont à celui qui a l'Argentine et comptent pour 1 territoire de plus. Personne ne peut les attaquer : pour les avoir, conquiers l'Argentine. | Sie gehören dem, der Argentinien hat, und zählen als 1 Gebiet extra. Niemand kann sie angreifen: Um sie zu bekommen, erobere Argentinien.
Cada território conquistado na jogada vale uma carta, entregue no fim dela. Três figuras iguais ou três diferentes viram exércitos. Com 5 cartas a troca é obrigatória. As trocas valem 4, 6, 8, 10, 12, 15 e depois 5 a mais a cada vez, contando as de todos. | Cada territorio conquistado en el turno vale una carta, que se entrega al final. Tres figuras iguales o tres diferentes se vuelven ejércitos. Con 5 cartas el cambio es obligatorio. Los cambios valen 4, 6, 8, 10, 12, 15 y después 5 más cada vez, contando los de todos. | Each territory conquered on your turn is worth one card, given at the end of it. Three matching or three different shapes become armies. With 5 cards you must trade. Trades are worth 4, 6, 8, 10, 12, 15 and then 5 more each time, counting everyone's. | Chaque territoire conquis pendant le tour vaut une carte, remise à la fin. Trois figures identiques ou trois différentes deviennent des armées. Avec 5 cartes, l'échange est obligatoire. Les échanges valent 4, 6, 8, 10, 12, 15, puis 5 de plus à chaque fois, tous joueurs confondus. | Jedes im Zug eroberte Gebiet bringt eine Karte, die es am Ende gibt. Drei gleiche oder drei verschiedene Figuren werden zu Armeen. Mit 5 Karten musst du tauschen. Die Tausche bringen 4, 6, 8, 10, 12, 15 und dann jedes Mal 5 mehr, gezählt über alle Spieler.
Cada carta trocada de um território seu põe mais 2 exércitos nele. | Cada carta cambiada de un territorio tuyo pone 2 ejércitos más en él. | Each traded card showing a territory you own puts 2 more armies there. | Chaque carte échangée d'un de tes territoires y ajoute 2 armées. | Jede getauschte Karte mit einem Gebiet von dir bringt dort 2 Armeen mehr.
Quem elimina um jogador fica com as cartas dele, até completar 5. Se passar, elas são sorteadas. | Quien elimina a un jugador se queda con sus cartas, hasta completar 5. Si se pasa, se sortean. | Whoever eliminates a player takes their cards, up to 5. If there are more, they're drawn at random. | Celui qui élimine un joueur prend ses cartes, jusqu'à 5. S'il y en a trop, elles sont tirées au sort. | Wer einen Spieler ausschaltet, bekommt dessen Karten, bis er 5 hat. Sind es mehr, wird gelost.
Bônus por continente | Bono por continente | Continent bonus | Bonus par continent | Kontinentbonus
Câmera | Cámara | Camera | Caméra | Kamera
Arraste para andar pelo mapa, role ou use dois dedos para aproximar, e arraste com o botão direito para inclinar. | Arrastra para moverte por el mapa, usa la rueda o dos dedos para acercar, y arrastra con el botón derecho para inclinar. | Drag to move around the map, scroll or pinch to zoom, and drag with the right button to tilt. | Glisse pour te déplacer, utilise la molette ou deux doigts pour zoomer, et glisse avec le bouton droit pour incliner. | Ziehe, um dich über die Karte zu bewegen, scrolle oder nimm zwei Finger zum Zoomen, und ziehe mit der rechten Taste zum Neigen.
Este navegador não conseguiu abrir o tabuleiro 3D. Ative a aceleração por hardware ou tente outro navegador. | Este navegador no pudo abrir el tablero 3D. Activa la aceleración por hardware o prueba otro navegador. | This browser couldn't open the 3D board. Turn on hardware acceleration or try another browser. | Ce navigateur n'a pas pu ouvrir le plateau 3D. Active l'accélération matérielle ou essaie un autre navigateur. | Dieser Browser konnte das 3D-Spielbrett nicht öffnen. Schalte die Hardwarebeschleunigung ein oder nimm einen anderen Browser.
Vai para Vladivostok | Va a Vladivostok | To Vladivostok | Vers Vladivostok | Nach Wladiwostok
Vai para Alasca | Va a Alaska | To Alaska | Vers l'Alaska | Nach Alaska
O navegador só libera o microfone em endereços https:// ou em localhost. | El navegador solo permite el micrófono en direcciones https:// o en localhost. | The browser only allows the microphone on https:// addresses or localhost. | Le navigateur n'autorise le micro que sur les adresses https:// ou localhost. | Der Browser erlaubt das Mikrofon nur bei https://-Adressen oder localhost.
Nenhum microfone encontrado neste aparelho. | No se encontró ningún micrófono en este aparato. | No microphone found on this device. | Aucun micro trouvé sur cet appareil. | Kein Mikrofon an diesem Gerät gefunden.
O microfone está bloqueado. Libere-o no cadeado ao lado do endereço e tente de novo. | El micrófono está bloqueado. Permítelo en el candado junto a la dirección e inténtalo de nuevo. | The microphone is blocked. Allow it from the padlock next to the address and try again. | Le micro est bloqué. Autorise-le via le cadenas à côté de l'adresse et réessaie. | Das Mikrofon ist blockiert. Erlaube es über das Schloss neben der Adresse und versuche es noch einmal.
Cumpra o seu objetivo | Cumple tu objetivo | Complete your goal | Atteins ton objectif | Erfülle dein Ziel
Você recebe um objetivo, como conquistar dois continentes ou 24 territórios. Quem cumprir primeiro o seu vence. Ele fica sempre à vista no canto da tela. | Recibes un objetivo, como conquistar dos continentes o 24 territorios. Gana quien cumpla primero el suyo. Siempre está a la vista en un rincón de la pantalla. | You get a goal, like conquering two continents or 24 territories. Whoever completes theirs first wins. It's always visible in the corner of the screen. | Tu reçois un objectif, comme conquérir deux continents ou 24 territoires. Le premier à l'atteindre gagne. Il reste toujours visible dans un coin de l'écran. | Du bekommst ein Ziel, zum Beispiel zwei Kontinente oder 24 Gebiete erobern. Wer seines zuerst erfüllt, gewinnt. Es steht immer in der Ecke des Bildschirms.
1. Coloque os seus exércitos | 1. Coloca tus ejércitos | 1. Place your armies | 1. Place tes armées | 1. Setze deine Armeen
No começo da sua vez você ganha exércitos. Escolha quantos pôr por toque e toque nos seus territórios. Aproxime pelo nome do continente ou com a roda do mouse. Na primeira rodada só se faz isso. | Al comienzo de tu turno ganas ejércitos. Elige cuántos poner por toque y toca tus territorios. Acércate con el nombre del continente o con la rueda del mouse. En la primera ronda solo se hace esto. | At the start of your turn you get armies. Choose how many to place per tap and tap your territories. Zoom with the continent names or the mouse wheel. In the first round that's all you do. | Au début de ton tour tu gagnes des armées. Choisis combien en poser par touche et touche tes territoires. Zoome avec le nom du continent ou la molette. À la première manche, on ne fait que ça. | Am Anfang deines Zuges bekommst du Armeen. Wähle, wie viele du pro Tipp setzt, und tippe auf deine Gebiete. Zoome mit den Namen der Kontinente oder dem Mausrad. In der ersten Runde machst du nur das.
Veja quem alcança quem | Mira quién alcanza a quién | See who reaches whom | Regarde qui atteint qui | Sieh, wer wen erreicht
As linhas ligam os países que podem se atacar. O Brasil, por exemplo, alcança Venezuela, Peru, Argentina e, pelo mar, a Argélia. Toque num país para ver só as ligações dele. | Las líneas unen los países que pueden atacarse. Brasil, por ejemplo, alcanza Venezuela, Perú, Argentina y, por mar, Argelia. Toca un país para ver solo sus conexiones. | Lines connect countries that can attack each other. Brazil, for example, reaches Venezuela, Peru, Argentina and, by sea, Algeria. Tap a country to see only its connections. | Les lignes relient les pays qui peuvent s'attaquer. Le Brésil, par exemple, atteint le Venezuela, le Pérou et le Chili, l'Argentine et, par la mer, l'Algérie. Touche un pays pour ne voir que ses liaisons. | Linien verbinden Länder, die sich angreifen können. Brasilien erreicht zum Beispiel Venezuela, Peru, Argentinien und über das Meer Algerien. Tippe auf ein Land, um nur seine Verbindungen zu sehen.
2. Ataque | 2. Ataca | 2. Attack | 2. Attaque | 2. Angriff
Toque no seu país, que precisa ter 2 exércitos ou mais, e depois no país que quer atacar. Escolha com quantos lutar, de 1 a 3, e aperte Atacar. O maior dado ganha de cada par, e empate é da defesa. Se conquistar, leve até 3 exércitos: nesta vez você só continua atacando de lá. | Toca tu país, que debe tener 2 ejércitos o más, y después el país que quieres atacar. Elige con cuántos luchar, de 1 a 3, y aprieta Atacar. En cada par gana el dado mayor, y el empate es de la defensa. Si conquistas, lleva hasta 3 ejércitos: en este turno solo sigues atacando desde ahí. | Tap your country, which needs 2 or more armies, then the country you want to attack. Choose how many fight, from 1 to 3, and press Attack. The higher die wins each pair, and ties go to the defense. If you conquer, take up to 3 armies: this turn you only keep attacking from there. | Touche ton pays, qui doit avoir 2 armées ou plus, puis le pays à attaquer. Choisis combien combattent, de 1 à 3, et appuie sur Attaquer. Le plus grand dé gagne chaque paire, et l'égalité va à la défense. Si tu conquiers, amène jusqu'à 3 armées : ce tour-ci, tu ne continues d'attaquer que de là. | Tippe auf dein Land, das 2 oder mehr Armeen braucht, und dann auf das Land, das du angreifen willst. Wähle, wie viele kämpfen, von 1 bis 3, und drücke Angreifen. Der höhere Würfel gewinnt jedes Paar, und bei Gleichstand gewinnt die Verteidigung. Nach einer Eroberung nimm bis zu 3 Armeen mit: In diesem Zug greifst du nur von dort weiter an.
3. Passe a vez | 3. Pasa el turno | 3. Pass the turn | 3. Passe ton tour | 3. Gib den Zug weiter
Não quer atacar mais? Aperte Passar. Antes de terminar, você ainda pode mover tropas entre quaisquer países seus, até de outro continente. Cada território conquistado vale uma carta, e 3 cartas viram mais exércitos. | ¿No quieres atacar más? Aprieta Pasar. Antes de terminar, todavía puedes mover tropas entre cualquiera de tus países, incluso de otro continente. Cada territorio conquistado vale una carta, y 3 cartas se vuelven más ejércitos. | Done attacking? Press Pass. Before finishing you can still move troops between any of your countries, even on another continent. Each conquered territory is worth one card, and 3 cards become more armies. | Fini d'attaquer ? Appuie sur Passer. Avant de finir, tu peux encore déplacer des troupes entre tous tes pays, même sur un autre continent. Chaque territoire conquis vaut une carte, et 3 cartes deviennent des armées. | Genug angegriffen? Drücke Passen. Vor dem Ende kannst du noch Truppen zwischen beliebigen eigenen Ländern bewegen, auch auf anderen Kontinenten. Jedes eroberte Gebiet bringt eine Karte, und 3 Karten werden zu mehr Armeen.
{0} de {1} | {0} de {1} | {0} of {1} | {0} sur {1} | {0} von {1}
Pular | Saltar | Skip | Passer | Überspringen
Voltar | Volver | Back | Retour | Zurück
Entendi, vamos jogar | Entendido, a jugar | Got it, let's play | Compris, jouons | Verstanden, spielen wir
Conquistar {t0} e {t1}. | Conquistar {t0} y {t1}. | Conquer {t0} and {t1}. | Conquérir {t0} et {t1}. | Erobere {t0} und {t1}.
Conquistar {t0} e {t1} e mais um continente à sua escolha. | Conquistar {t0} y {t1} y un continente más a tu elección. | Conquer {t0} and {t1} plus one more continent of your choice. | Conquérir {t0} et {t1}, plus un continent au choix. | Erobere {t0} und {t1} und noch einen Kontinent deiner Wahl.
Conquistar {0} territórios com pelo menos 2 exércitos em cada um. | Conquistar {0} territorios con al menos 2 ejércitos en cada uno. | Conquer {0} territories with at least 2 armies in each. | Conquérir {0} territoires avec au moins 2 armées dans chacun. | Erobere {0} Gebiete mit mindestens 2 Armeen in jedem.
Conquistar {0} territórios à sua escolha. | Conquistar {0} territorios a tu elección. | Conquer {0} territories of your choice. | Conquérir {0} territoires au choix. | Erobere {0} Gebiete deiner Wahl.
Destruir totalmente os exércitos da cor {c0} ({1}). | Destruir por completo los ejércitos de color {c0} ({1}). | Completely destroy the {c0} armies ({1}). | Détruire totalement les armées de couleur {c0} ({1}). | Vernichte alle Armeen der Farbe {c0} ({1}).
{t0} ({1} de {2}) | {t0} ({1} de {2}) | {t0} ({1} of {2}) | {t0} ({1} sur {2}) | {t0} ({1} von {2})
Eliminar todos os adversários. | Eliminar a todos los adversarios. | Eliminate all opponents. | Éliminer tous les adversaires. | Schalte alle Gegner aus.
A partida já terminou. | La partida ya terminó. | The game is already over. | La partie est déjà finie. | Die Partie ist schon vorbei.
Não é a sua vez. | No es tu turno. | It's not your turn. | Ce n'est pas ton tour. | Du bist nicht dran.
Escolha quantos exércitos vão ocupar o território. | Elige cuántos ejércitos van a ocupar el territorio. | Choose how many armies will occupy the territory. | Choisis combien d'armées vont occuper le territoire. | Wähle, wie viele Armeen das Gebiet besetzen.
Na primeira rodada só se colocam exércitos. A partir da segunda dá para atacar e mover. | En la primera ronda solo se colocan ejércitos. Desde la segunda se puede atacar y mover. | In the first round you only place armies. From the second on you can attack and move. | À la première manche, on ne fait que placer. Dès la deuxième, on peut attaquer et déplacer. | In der ersten Runde werden nur Armeen gesetzt. Ab der zweiten kannst du angreifen und bewegen.
Na primeira rodada só se colocam exércitos. | En la primera ronda solo se colocan ejércitos. | In the first round you only place armies. | À la première manche, on ne fait que placer des armées. | In der ersten Runde werden nur Armeen gesetzt.
Nesta jogada não dá mais para voltar a essa etapa. | En este turno ya no se puede volver a esa etapa. | You can't go back to that step this turn. | Impossible de revenir à cette étape pendant ce tour. | In diesem Zug kannst du nicht mehr zu diesem Schritt zurück.
Você não tem exércitos livres para mover. | No tienes ejércitos libres para mover. | You have no free armies to move. | Tu n'as pas d'armées libres à déplacer. | Du hast keine freien Armeen zum Bewegen.
Faltam {0} exército(s) para colocar. | Faltan {0} ejército(s) por colocar. | {0} army(ies) left to place. | Il reste {0} armée(s) à placer. | Noch {0} Armee(n) zu setzen.
Com 5 cartas ou mais a troca é obrigatória. | Con 5 cartas o más el cambio es obligatorio. | With 5 or more cards you must trade. | Avec 5 cartes ou plus, l'échange est obligatoire. | Mit 5 oder mehr Karten musst du tauschen.
Os exércitos que faltam são o bônus de um continente: coloque-os dentro dele. | Los ejércitos que faltan son el bono de un continente: colócalos dentro de él. | The remaining armies are a continent bonus: place them inside it. | Les armées restantes sont un bonus de continent : place-les dedans. | Die übrigen Armeen sind ein Kontinentbonus: Setze sie innerhalb des Kontinents.
Você já colocou todos os exércitos. | Ya colocaste todos los ejércitos. | You already placed all your armies. | Tu as placé toutes tes armées. | Du hast schon alle Armeen gesetzt.
Esse ataque não é possível. | Ese ataque no es posible. | That attack isn't possible. | Cette attaque est impossible. | Dieser Angriff ist nicht möglich.
É preciso ter pelo menos 2 exércitos para atacar. | Hace falta tener al menos 2 ejércitos para atacar. | You need at least 2 armies to attack. | Il faut au moins 2 armées pour attaquer. | Zum Angreifen brauchst du mindestens 2 Armeen.
Escolha 3 cartas iguais ou 3 diferentes. | Elige 3 cartas iguales o 3 diferentes. | Choose 3 matching or 3 different cards. | Choisis 3 cartes identiques ou 3 différentes. | Wähle 3 gleiche oder 3 verschiedene Karten.
Só dá para trocar cartas no começo da jogada. | Solo se pueden cambiar cartas al comienzo del turno. | You can only trade cards at the start of your turn. | On n'échange les cartes qu'au début du tour. | Karten kannst du nur am Anfang deines Zuges tauschen.
Esses exércitos não podem mais se deslocar nesta jogada. | Esos ejércitos ya no pueden moverse en este turno. | Those armies can't move again this turn. | Ces armées ne peuvent plus bouger à ce tour. | Diese Armeen können sich in diesem Zug nicht mehr bewegen.
Só dá para deslocar entre territórios seus. | Solo se puede mover entre territorios tuyos. | You can only move between your own territories. | On ne se déplace qu'entre ses propres territoires. | Du kannst nur zwischen deinen eigenen Gebieten bewegen.
Você entrou nesta sala em outra janela. | Entraste a esta sala en otra ventana. | You joined this room in another window. | Tu es entré dans ce salon dans une autre fenêtre. | Du bist diesem Raum in einem anderen Fenster beigetreten.
A sala está lotada. | La sala está llena. | The room is full. | Le salon est plein. | Der Raum ist voll.
A sala está cheia. | La sala está llena. | The room is full. | Le salon est plein. | Der Raum ist voll.
{0} entrou. | {0} entró. | {0} joined. | {0} est entré. | {0} ist beigetreten.
{0} entrou para assistir. | {0} entró a mirar. | {0} joined to watch. | {0} est entré pour regarder. | {0} schaut jetzt zu.
{0} caiu. Se não voltar logo, um robô joga no lugar. | {0} se desconectó. Si no vuelve pronto, juega un robot en su lugar. | {0} dropped. If they don't come back soon, a bot will play for them. | {0} est déconnecté. Sans retour rapide, un robot jouera à sa place. | {0} hat die Verbindung verloren. Ohne baldige Rückkehr spielt ein Bot weiter.
{0} saiu. | {0} salió. | {0} left. | {0} est parti. | {0} ist gegangen.
Chame alguém com o código da sala ou adicione um robô. | Invita a alguien con el código de la sala o agrega un robot. | Invite someone with the room code or add a bot. | Invite quelqu'un avec le code du salon ou ajoute un robot. | Lade jemanden mit dem Raumcode ein oder füge einen Bot hinzu.
Entre em uma sala primeiro. | Entra primero en una sala. | Join a room first. | Entre d'abord dans un salon. | Tritt zuerst einem Raum bei.
A partida já começou. | La partida ya empezó. | The game has already started. | La partie a déjà commencé. | Das Spiel hat schon begonnen.
Só quem criou a sala pode fazer isso. | Solo quien creó la sala puede hacer eso. | Only the room's creator can do that. | Seul le créateur du salon peut faire ça. | Das kann nur, wer den Raum erstellt hat.
Escreva o seu nome. | Escribe tu nombre. | Write your name. | Écris ton nom. | Schreib deinen Namen.
Não existe sala com esse código. | No existe una sala con ese código. | There's no room with that code. | Aucun salon avec ce code. | Es gibt keinen Raum mit diesem Code.
Essa cor já foi escolhida. | Ese color ya fue elegido. | That color is taken. | Cette couleur est déjà prise. | Diese Farbe ist schon vergeben.
Você foi removido da sala. | Te quitaron de la sala. | You were removed from the room. | Tu as été retiré du salon. | Du wurdest aus dem Raum entfernt.
Você está só assistindo. | Solo estás mirando. | You are only watching. | Tu es seulement spectateur. | Du schaust nur zu.
Que idioma você quer falar? | ¿Qué idioma quieres hablar? | Which language do you want to speak? | Quelle langue veux-tu parler ? | Welche Sprache möchtest du sprechen?
Escreva ou fale o nome do idioma | Escribe o di el nombre del idioma | Type or say the name of the language | Écris ou dis le nom de la langue | Schreib oder sag den Namen der Sprache
Falar | Hablar | Speak | Parler | Sprechen
Ouvindo… | Escuchando… | Listening… | J'écoute… | Ich höre zu…
Não entendi. Tente de novo ou toque num idioma. | No entendí. Prueba otra vez o toca un idioma. | I didn't get that. Try again or tap a language. | Je n'ai pas compris. Réessaie ou touche une langue. | Das habe ich nicht verstanden. Versuch es noch einmal oder tippe auf eine Sprache.
Este navegador não reconhece a fala. Escreva ou toque num idioma. | Este navegador no reconoce la voz. Escribe o toca un idioma. | This browser can't recognize speech. Type or tap a language. | Ce navigateur ne reconnaît pas la voix. Écris ou touche une langue. | Dieser Browser erkennt keine Sprache. Schreib oder tippe auf eine Sprache.
Nenhum idioma começa assim. | Ningún idioma empieza así. | No language starts like that. | Aucune langue ne commence ainsi. | Keine Sprache beginnt so.
América do Norte | América del Norte | North America | Amérique du Nord | Nordamerika
América do Sul | América del Sur | South America | Amérique du Sud | Südamerika
Europa | Europa | Europe | Europe | Europa
África | África | Africa | Afrique | Afrika
Ásia | Asia | Asia | Asie | Asien
Oceania | Oceanía | Oceania | Océanie | Ozeanien
Alasca | Alaska | Alaska | Alaska | Alaska
Groenlândia | Groenlandia | Greenland | Groenland | Grönland
Califórnia | California | California | Californie | Kalifornien
Nova York | Nueva York | New York | New York | New York
México | México | Mexico | Mexique | Mexiko
Peru | Perú | Peru | Pérou | Peru
Brasil | Brasil | Brazil | Brésil | Brasilien
Argentina | Argentina | Argentina | Argentine | Argentinien
Islândia | Islandia | Iceland | Islande | Island
Inglaterra | Inglaterra | England | Angleterre | England
Suécia | Suecia | Sweden | Suède | Schweden
Alemanha | Alemania | Germany | Allemagne | Deutschland
França | Francia | France | France | Frankreich
Polônia | Polonia | Poland | Pologne | Polen
Moscou | Moscú | Moscow | Moscou | Moskau
Argélia | Argelia | Algeria | Algérie | Algerien
Egito | Egipto | Egypt | Égypte | Ägypten
Exércitos no mapa | Ejércitos en el mapa | Armies on the map | Armées sur la carte | Armeen auf der Karte
Personagens | Personajes | Characters | Personnages | Figuren
Fichas redondas | Fichas redondas | Round tokens | Jetons ronds | Runde Spielsteine
Mapa | Mapa | Map | Carte | Karte
Mundo | Mundo | World | Monde | Welt
Instalar o jogo | Instalar el juego | Install the game | Installer le jeu | Spiel installieren
Bônus por região, no mapa do Egito Antigo | Bono por región, en el mapa del Antiguo Egipto | Region bonus, on the Ancient Egypt map | Bonus par région, sur la carte de l’Égypte antique | Regionsbonus auf der Karte Altes Ägypten
E mais uma região inteira, qualquer uma que você quiser. | Y una región entera más, la que tú quieras. | Plus one more whole region, any one you like. | Et une autre région entière, celle que tu veux. | Und noch eine ganze Region, egal welche.
Você domina a região inteira: +{1} exércitos por rodada | Dominas la región entera: +{1} ejércitos por ronda | You control the whole region: +{1} armies per round | Tu domines toute la région : +{1} armées par manche | Du beherrschst die ganze Region: +{1} Armeen pro Runde
{0} domina a região inteira: +{1} exércitos por rodada | {0} domina la región entera: +{1} ejércitos por ronda | {0} controls the whole region: +{1} armies per round | {0} domine toute la région : +{1} armées par manche | {0} beherrscht die ganze Region: +{1} Armeen pro Runde
O que falta é bônus de região: coloque dentro dela. | Lo que falta es el bono de región: colócalo dentro de ella. | What's left is a region bonus: place it inside that region. | Il reste le bonus de région : place-le dans cette région. | Der Rest ist ein Regionsbonus: Setze ihn innerhalb der Region.
Os exércitos que faltam são o bônus de uma região: coloque-os dentro dela. | Los ejércitos que faltan son el bono de una región: colócalos dentro de ella. | The remaining armies are a region bonus: place them inside it. | Les armées restantes sont un bonus de région : place-les dedans. | Die übrigen Armeen sind ein Regionsbonus: Setze sie dort hinein.
Conquistar {t0} e {t1} e mais uma região à sua escolha. | Conquistar {t0} y {t1} y una región más a tu elección. | Conquer {t0} and {t1} plus one more region of your choice. | Conquérir {t0} et {t1}, plus une région au choix. | Erobere {t0} und {t1} und noch eine Region deiner Wahl.
Egito Antigo | Antiguo Egipto | Ancient Egypt | Égypte antique | Altes Ägypten
Baixo Egito | Bajo Egipto | Lower Egypt | Basse-Égypte | Unterägypten
Médio Egito | Egipto Medio | Middle Egypt | Moyenne-Égypte | Mittelägypten
Alto Egito | Alto Egipto | Upper Egypt | Haute-Égypte | Oberägypten
Deserto Líbico | Desierto Líbico | Libyan Desert | Désert libyque | Libysche Wüste
Mar Vermelho | Mar Rojo | Red Sea | Mer Rouge | Rotes Meer
Sinai | Sinaí | Sinai | Sinaï | Sinai
Racótis | Racotis | Rhacotis | Rhakotis | Rhakotis
Náucratis | Náucratis | Naucratis | Naucratis | Naukratis
Buto | Buto | Buto | Bouto | Buto
Sais | Sais | Sais | Saïs | Sais
Mendes | Mendes | Mendes | Mendès | Mendes
Sebenitos | Sebenitos | Sebennytos | Sebennytos | Sebennytos
Bubástis | Bubastis | Bubastis | Bubastis | Bubastis
Tânis | Tanis | Tanis | Tanis | Tanis
Gizé | Guiza | Giza | Gizeh | Gizeh
Mênfis | Menfis | Memphis | Memphis | Memphis
Crocodilópolis | Cocodrilópolis | Crocodilopolis | Crocodilopolis | Krokodilopolis
Heracleópolis | Heracleópolis | Heracleopolis | Héracléopolis | Herakleopolis
Hermópolis | Hermópolis | Hermopolis | Hermopolis | Hermopolis
Licópolis | Licópolis | Lycopolis | Lycopolis | Lykopolis
Abidos | Abidos | Abydos | Abydos | Abydos
Dendera | Dendera | Dendera | Dendérah | Dendera
Tebas | Tebas | Thebes | Thèbes | Theben
Edfu | Edfú | Edfu | Edfou | Edfu
Elefantina | Elefantina | Elephantine | Éléphantine | Elephantine
Abu Simbel | Abu Simbel | Abu Simbel | Abou Simbel | Abu Simbel
Paretônio | Paretonio | Paraetonium | Paraetonium | Paraitonion
Tjehenu | Tjehenu | Tjehenu | Tjéhénou | Tjehenu
Oráculo de Amon | Oráculo de Amón | Oracle of Amun | Oracle d’Amon | Orakel des Amun
Tjemehu | Tjemehu | Tjemehu | Tjéméhou | Tjemehu
Oásis do Norte | Oasis del Norte | Northern Oasis | Oasis du Nord | Nördliche Oase
Mar de Areia | Mar de Arena | Sea of Sand | Mer de sable | Sandmeer
Oásis da Vaca | Oasis de la Vaca | Oasis of the Cow | Oasis de la Vache | Oase der Kuh
Mut | Mut | Mut | Mout | Mut
Hibis | Hibis | Hibis | Hibis | Hibis
Yam | Yam | Yam | Yam | Jam
Núbia | Nubia | Nubia | Nubie | Nubien
Porto de Quéops | Puerto de Keops | Port of Khufu | Port de Khéops | Hafen des Cheops
Deserto Oriental | Desierto Oriental | Eastern Desert | Désert oriental | Östliche Wüste
Monte Pórfiro | Monte Pórfido | Porphyry Mountain | Mont Porphyre | Porphyrberg
Hamamat | Hamamat | Hammamat | Hammamat | Hammamat
Minas de Ouro | Minas de Oro | Gold Mines | Mines d’or | Goldminen
Berenice | Berenice | Berenice | Bérénice | Berenike
Caminho de Hórus | Camino de Horus | Way of Horus | Chemin d’Horus | Horusweg
Pitom | Pitom | Pithom | Pithom | Pithom
Terra dos Shasu | Tierra de los Shasu | Land of the Shasu | Terre des Shasou | Land der Schasu
Minas de Turquesa | Minas de Turquesa | Turquoise Mines | Mines de turquoise | Türkisminen
Monte Sinai | Monte Sinaí | Mount Sinai | Mont Sinaï | Berg Sinai
Mundo Antigo | Mundo Antiguo | Ancient World | Monde antique | Alte Welt
Bônus por continente, no mapa do Mundo Antigo | Bono por continente, en el mapa del Mundo Antiguo | Continent bonus, on the Ancient World map | Bonus par continent, sur la carte du Monde antique | Kontinentbonus auf der Karte Alte Welt
Oriente Próximo | Cercano Oriente | Near East | Proche-Orient | Vorderer Orient
Ásia Central | Asia Central | Central Asia | Asie centrale | Zentralasien
Extremo Oriente | Lejano Oriente | Far East | Extrême-Orient | Ferner Osten
Albion | Albión | Albion | Albion | Albion
Escandinávia | Escandinavia | Scandinavia | Scandinavie | Skandinavien
Gália | Galia | Gaul | Gaule | Gallien
Ibéria | Iberia | Iberia | Ibérie | Iberien
Germânia | Germania | Germania | Germanie | Germanien
Itália | Italia | Italy | Italie | Italien
Egeu | Egeo | Aegean | Égée | Ägäis
Estepes | Estepas | Steppes | Steppes | Steppen
Líbia | Libia | Libya | Libye | Libyen
Atlas | Atlas | Atlas | Atlas | Atlas
Saara | Sáhara | Sahara | Sahara | Sahara
Sahel | Sahel | Sahel | Sahel | Sahel
Punt | Punt | Punt | Pount | Punt
Grandes Lagos | Grandes Lagos | Great Lakes | Grands Lacs | Große Seen
Kalahari | Kalahari | Kalahari | Kalahari | Kalahari
Anatólia | Anatolia | Anatolia | Anatolie | Anatolien
Canaã | Canaán | Canaan | Canaan | Kanaan
Suméria | Sumeria | Sumer | Sumer | Sumer
Arábia | Arabia | Arabia | Arabie | Arabien
Magan | Magán | Magan | Magan | Magan
Elam | Elam | Elam | Élam | Elam
Harappa | Harappa | Harappa | Harappa | Harappa
Decã | Decán | Deccan | Deccan | Dekkan
Ganges | Ganges | Ganges | Gange | Ganges
Báctria | Bactria | Bactria | Bactriane | Baktrien
Altai | Altái | Altai | Altaï | Altai
Urais | Urales | Urals | Oural | Ural
Rio Amarelo | Río Amarillo | Yellow River | Fleuve Jaune | Gelber Fluss
Rio Yangtzé | Río Yangtsé | Yangtze River | Yangzi Jiang | Jangtsekiang
Jomon | Jomon | Jomon | Jomon | Jomon
Manchúria | Manchuria | Manchuria | Mandchourie | Mandschurei
Mekong | Mekong | Mekong | Mékong | Mekong
Insulíndia | Insulindia | Maritime Southeast Asia | Insulinde | Insulinde
Siwa | Siwa | Siwa | Siwa | Siwa
Jogar contra robôs | Jugar contra robots | Play against robots | Jouer contre des robots | Gegen Roboter spielen
Sem internet só dá para jogar contra robôs. | Sin internet solo se puede jugar contra robots. | Without internet you can only play against robots. | Sans internet, on ne peut jouer que contre des robots. | Ohne Internet kannst du nur gegen Roboter spielen.
Dificuldade dos robôs | Dificultad de los robots | Robot difficulty | Difficulté des robots | Schwierigkeit der Roboter
Fácil | Fácil | Easy | Facile | Leicht
Médio | Medio | Medium | Moyen | Mittel
Difícil | Difícil | Hard | Difficile | Schwer
Ranking | Ranking | Ranking | Classement | Rangliste
Lutas | Luchas | Battles | Combats | Kämpfe
Esta partida roda neste aparelho, sem precisar de internet, e não entra no ranking. | Esta partida funciona en este dispositivo, sin necesitar internet, y no entra en el ranking. | This game runs on this device, needs no internet, and does not count in the ranking. | Cette partie se joue sur cet appareil, sans internet, et ne compte pas pour le classement. | Dieses Spiel läuft auf diesem Gerät, braucht kein Internet und zählt nicht für die Rangliste.
Sudão | Sudán | Sudan | Soudan | Sudan
África do Sul | Sudáfrica | South Africa | Afrique du Sud | Südafrika
Oriente Médio | Medio Oriente | Middle East | Moyen-Orient | Naher Osten
Sibéria | Siberia | Siberia | Sibérie | Sibirien
Tchita | Chitá | Chita | Tchita | Tschita
Mongólia | Mongolia | Mongolia | Mongolie | Mongolei
Índia | India | India | Inde | Indien
Japão | Japón | Japan | Japon | Japan
Vietnã | Vietnam | Vietnam | Viêt Nam | Vietnam
Borneo | Borneo | Borneo | Bornéo | Borneo
Nova Guiné | Nueva Guinea | New Guinea | Nouvelle-Guinée | Neuguinea
Austrália | Australia | Australia | Australie | Australien
China | China | China | Chine | China
`;
// Cores à parte: podem ser também nome de gente (Rosa, Branco), então só valem onde o jogo fala de cor.
export const CORES = String.raw`
Vermelho | Rojo | Red | Rouge | Rot
Azul | Azul | Blue | Bleu | Blau
Verde | Verde | Green | Vert | Grün
Amarelo | Amarillo | Yellow | Jaune | Gelb
Preto | Negro | Black | Noir | Schwarz
Branco | Blanco | White | Blanc | Weiß
Roxo | Violeta | Purple | Violet | Lila
Laranja | Naranja | Orange | Orange | Orange
Rosa | Rosa | Pink | Rose | Rosa
Ciano | Cian | Cyan | Cyan | Cyan
`;
