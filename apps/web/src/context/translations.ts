
export const translations = {
    en: {
        email: "Email address",
        publicLobbies: "Public lobbies",
        searchLobbyName: "Search by name",
        matchStatus: "Match status",
        allStatuses: "All",
        waiting: "Waiting",
        playing: "In match",
        finished: "Match finished",
        spaceInLobby: "Space in lobby",
        sortBy: "Sort by",
        newestFirst: "Newest first",
        nameOrder: "Name (A–Z)",
        mostPlayers: "Most players",
        refreshPublicLobbies: "Refresh public lobbies",
        refreshingLobbies: "Refreshing…",
        lobbyResults: "Results:",
        players: "players",
        noPublicLobbies: "No public lobbies yet.",
        noMatchingLobbies: "No lobbies match your search.",
        lobbyPages: "Public lobby pages",
        page: "Page",
        previousPage: "Previous",
        nextPage: "Next",
        noprofile: "Guest profiles do not have an account profile.",
        disconnected: "Disconnected",
        joining: "Joining...",
        joined: "Connected",
        you: "(You)",
        admin: "(Admin)",
        kick: "Kick",
        addBot: "Add bot",
        computerPlayer: "Computer player",
        botPractice: "Matches with bots are practice games and award 0 XP.",
        kicking: "Kicking...",
        refreshPlayers: "Refresh players",
        removedFromLobby: "The administrator removed you from the lobby.",
        guestIdentityExpired: "Your guest identity is no longer registered. Please join again.",
        joinLobby: "Join lobby",
        guestUsername: "Guest username",
        Username: "Username",   
        winner: "Winner",
        roundComplete: "Round complete.",
        finishedFirst: "Finished first.",
        finalTurns: "Final turns",
        nextRound: "Next round",
        spectating: "You are spectating. Join the next match to play.",
        total: "Total",
        signIn: "Sign in",
        signedInAs: "Signed in as",
        cannotRefreshLobby: "Cannot refresh lobby: Failed to fetch",
        revealCards: "Reveal 2 of your cards.",
        registeredPlayers: "registered player(s) · Revision 2",
        liveConnection: "Live connection",
        scoreHistory: "Score history",
        heldCard: "Held card",
        discardAndReveal: "Discard and reveal",
        takeDiscard: "Take discard",
        drawDeck: "Draw deck",
        round: "Round",
        game: "Start game",
        lang: "Language:",
        rights: "All rights reserved.",
        lobby: "Lobby",
        about: "About the game",
        privacy: "Privacy Policy",
        terms: "Terms of Service",
        back: "Back to Lobby",
        home: "Home",
        board: "Leaderboard",
        profile: "Profile",
        update: "Last updated: November 15, 2026",
        legalUpdate: "Last updated December 10, 2026",

        // Privacy Policy
        pp1: "Project and contact",
        pp1p: `Jojo’s Sky is an evaluation project built by students at 42 Paris. For privacy questions, email the project team at assabich@student.42.fr.`,
        pp2: "Accounts and gameplay",
        pp2p: `Guests choose a display name to play. If you register, we store your email, username, avatar choice, and a password hash to manage your account. We also save completed match results and related statistics for registered players.
Other players can see your display name, avatar, and in-game scores. Registered usernames, avatars, and rankings are also available through the public leaderboard API.`,
        pp3: "Cookies and browser storage",
        pp3p: `A sign-in cookie keeps you signed in for up to 14 days from login, or until you log out. Your browser also stores a guest credential and remembers your language, theme, and sound preferences.`,
        pp4: "Storage and retention",
        pp4p: `Live lobbies and matches are held in server memory. Account data and saved results remain in the database until deleted. Server logs may include IP addresses and request details to operate and protect the service.`,
        pp5: "Your rights",
        pp5p: `Contact the project team to request access to, correction of, or deletion of your data, or to exercise other applicable privacy rights.`,

        // Terms of Service
        ts1: "Using Jojo’s Sky",
        ts1p: `Jojo’s Sky is a free student project built for 42’s ft_transcendence evaluation. You can play as a guest or create an account. Keep your password private.`,
        ts2: "Fair play",
        ts2p: `Respect other players and play fairly. Harassment, impersonation, cheating, and deliberately disrupting matches are prohibited. The demo may be reset or taken offline.`,
        ts3: "Contact",
        ts3p: `For questions or to report a problem, email assabich@student.42.fr.`,

        a1: `Game Inspiration`,
        a1p: `This game is inspired by the card game Skyjo [skiʒo], a German card game released in 2015. It was designed by Alexander Bernhardt and is published by his own publishing company, Magilano. The game is played by 2 to 8 players, aged 8 and above. A game lasts between 15 and 45 minutes.`,
        a2: `Game Composition`,
        a2p: `The game consists of 150 cards with values ranging from –2 to +12.

The distribution of the cards is as follows: there are ten copies of each card from +1 to +12, as well as ten –1 cards. The 0 card appears 15 times, while the –2 card appears only 5 times.`,
        a3: `Original Gameplay`,
        a3p: ``,
        a31: `OBJECTIVE`,
        a31p: `Skyjo is played over several rounds and ends as soon as one player reaches 100 points or more. The player with the lowest total score wins the game.`,
        a32: `SETTING UP A ROUND`,
        a32p: `First, each player is dealt 12 cards face down. Then, one card is placed face up in the middle of the table to start the discard pile. The remaining cards are placed face down next to it to form the draw pile.

Each player arranges their 12 cards face down in front of them, in four columns of three cards each. Finally, each player turns two cards of their choice face up.`,
        a33: `STARTING A ROUND`,
        a33p: `The player with the highest total value on their two face-up cards starts the round.

Example: Player A reveals a 12 and a –2, giving them a total of 10. Player B reveals a 4 and a 2, giving them a total of 6. Since Player A has the higher total, they start the game.`,
        a34: `PLAYING A ROUND`,
        a34p: `On their turn, a player can choose to take either the top face-up card from the discard pile (Option 1) or the top face-down card from the draw pile (Option 2).

**Option 1: Taking the top face-up card from the discard pile**

The player must immediately exchange this card with one of their 12 cards and place the new card face up. They can freely choose between their face-up and face-down cards. Face-down cards must not be looked at before the exchange. The replaced card is placed face up on the discard pile.

**Option 2: Drawing the top face-down card from the draw pile**

The player can look at the drawn card and decide whether to exchange it with one of their cards (face up or face down) or discard it.

If they decide to keep the drawn card, they exchange it with one of their cards, following the same procedure described in Option 1. If they do not want to keep it, they place it face up on the discard pile and must turn one of their own cards face up.

Their turn then ends, and play passes to the next player in a clockwise direction.

**Special Rule:** If a player reveals or places three identical cards in the same column, they get rid of all three cards by placing them on the discard pile (the row of cards with a value of 9, Figure 2).

This rule also applies during the final turn of a round, when all remaining face-down cards are revealed and the points are calculated.

If a column of three identical cards is formed as a result of an exchange with a card from either the draw pile or the discard pile, all three identical cards must still be placed on the discard pile after the exchanged card.`,
        a35: `ENDING A ROUND`,
        a35p: `When a player has revealed all their cards, they have taken their final turn. All remaining players then take one more turn to complete the round.`,
        a36: `SCORING`,
        a36p: `Players who still have face-down cards must turn them face up. Each player then calculates the total value of their cards.

- If the total score is positive, it is added to the player's cumulative score from previous rounds.
- If the total score is negative, it is subtracted from the player's cumulative score from previous rounds.

If the player who ended the round (the first player to reveal all their cards) does not have the strictly lowest score for that round, their score for that round is doubled (Figure 3).

**Important:** This rule only applies to positive scores.

Example: Player A reveals all their cards and ends the round. At the end of the round, Player A has 10 points, Player B has 24 points, and Player C also has 10 points. Since Player A does not have the strictly lowest score, their score is doubled to 20 points.`,
        a37: `END OF THE GAME`,
        a37p: `At the end of each round, each player's points are added to their cumulative score from previous rounds. The game ends as soon as a player reaches 100 points or more. The player with the lowest cumulative score wins the game.`,
        a4: `Resources`,
        a4p: `- https://magilano.com/en/products/skyjo
- http://jeuxstrategieter.free.fr/Skyjo_complet.php`,


    },


//---------------------------------------------------------



    fr: {
        email: "Adresse e-mail",
        publicLobbies: "Salons publics",
        searchLobbyName: "Rechercher par nom",
        matchStatus: "État de la partie",
        allStatuses: "Tous",
        waiting: "En attente",
        playing: "Partie en cours",
        finished: "Partie terminée",
        spaceInLobby: "Places disponibles",
        sortBy: "Trier par",
        newestFirst: "Plus récents",
        nameOrder: "Nom (A à Z)",
        mostPlayers: "Plus de joueurs",
        refreshPublicLobbies: "Actualiser les salons publics",
        refreshingLobbies: "Actualisation…",
        lobbyResults: "Résultats :",
        players: "joueurs",
        noPublicLobbies: "Aucun salon public pour le moment.",
        noMatchingLobbies: "Aucun salon ne correspond à votre recherche.",
        lobbyPages: "Pages des salons publics",
        page: "Page",
        previousPage: "Précédente",
        nextPage: "Suivante",
        noprofile: "Les profils invités ne disposent pas de profil de compte.",
        disconnected: "Déconnecté",
        joining: "Connexion en cours...",
        joined: "Connecté",
        you: "(Vous)",
        admin: "(Administrateur)",
        kick: "Expulser",
        addBot: "Ajouter un bot",
        computerPlayer: "Joueur automatique",
        botPractice: "Les parties avec des bots sont des entraînements et rapportent 0 XP.",
        kicking: "Expulsion en cours...",
        refreshPlayers: "Actualiser les joueurs",
        removedFromLobby: "L'administrateur vous a retiré du salon.",
        guestIdentityExpired: "Votre identité d'invité n'est plus enregistrée. Veuillez rejoindre le salon à nouveau.",
        joinLobby: "Rejoindre le salon",
        guestUsername: "Nom d'utilisateur invité",
        Username: "Nom d'utilisateur",
        winner: "Gagnant",
        finalTurns: "Derniers tours",
        finishedFirst: "A terminé en première position.",
        roundComplete: "Manche terminée.",
        nextRound: "Manche suivante",
        spectating: "Vous êtes spectateur. Rejoignez la prochaine partie pour jouer.",
        total: "Total",
        scoreHistory: "Historique des scores",
        signIn: "Se connecter",
        signedInAs: "Connecté en tant que",
        cannotRefreshLobby: "Impossible d'actualiser le salon : échec de la récupération",
        revealCards: "Révélez 2 de vos cartes.",
        registeredPlayers: " joueur(s) inscrit(s) · Révision 2",
        liveConnection: "Connexion en direct",
        discardAndReveal: "Défausser et révéler",
        heldCard: "Carte en main",
        takeDiscard: "Prendre la défausse",
        drawDeck: "Pioche",
        round: "Manche",
        game: "Le jeu",
        lang: "Langue:",
        rights: "Tous droits réservés.",
        lobby: "Salon",
        about: "À propos du jeu",
        privacy: "Politique de confidentialité",
        terms: "Conditions d'utilisation",
        back: "Retour au salon",
        home: "Accueil",
        board: "Classement",
        profile: "Profil",
        update: "Mis à jour : 15 Novembre 2026",
        legalUpdate: "Dernière mise à jour le 10 décembre 2026",

        // Privacy Policy
        pp1: "Projet et contact",
        pp1p: `Jojo’s Sky est un projet d’évaluation réalisé par des étudiants de 42 Paris. Pour toute question relative à vos données, écrivez à l’équipe du projet à l’adresse assabich@student.42.fr.`,
        pp2: "Comptes et parties",
        pp2p: `Pour jouer en tant qu’invité, choisissez un pseudonyme. Si vous créez un compte, nous conservons votre adresse e-mail, votre pseudonyme, votre avatar et une empreinte de votre mot de passe pour gérer votre compte. Nous enregistrons aussi les résultats des parties terminées et les statistiques associées pour les joueurs inscrits.
Les autres joueurs peuvent voir votre pseudonyme, votre avatar et vos scores en cours de partie. Les pseudonymes, avatars et classements des joueurs inscrits sont également accessibles via l’API publique du classement.`,
        pp3: "Cookies et stockage dans le navigateur",
        pp3p: `Un cookie de connexion maintient votre session ouverte pendant 14 jours au maximum à compter de votre connexion, ou jusqu’à votre déconnexion. Votre navigateur conserve également un identifiant d’invité et mémorise vos préférences de langue, de thème et de son.`,
        pp4: "Stockage et conservation",
        pp4p: `Les salons et les parties en cours sont conservés dans la mémoire du serveur. Les données de compte et les résultats enregistrés restent dans la base de données jusqu’à leur suppression. Les journaux du serveur peuvent contenir des adresses IP et des informations sur les requêtes pour faire fonctionner le service et le protéger.`,
        pp5: "Vos droits",
        pp5p: `Contactez l’équipe du projet pour demander l’accès à vos données, leur rectification ou leur effacement, ou pour exercer vos autres droits applicables.`,

        // Terms of Service
        ts1: "Utiliser Jojo’s Sky",
        ts1p: `Jojo’s Sky est un projet étudiant gratuit, réalisé pour l’évaluation de ft_transcendence à 42. Vous pouvez jouer en tant qu’invité ou créer un compte. Gardez votre mot de passe confidentiel.`,
        ts2: "Règles de conduite",
        ts2p: `Respectez les autres joueurs et jouez honnêtement. Le harcèlement, l’usurpation d’identité, la triche et la perturbation intentionnelle des parties sont interdits. La démo peut être réinitialisée ou mise hors ligne.`,
        ts3: "Contact",
        ts3p: `Pour poser une question ou signaler un problème, écrivez à assabich@student.42.fr.`,

        a1: `Inspiration du jeu`,
        a1p: `Ce jeu est inspiré du jeu de cartes Skyjo [skiʒo], un jeu de cartes d'origine allemande sorti en 2015. Il a été imaginé par Alexander Bernhardt et est édité par sa propre maison d'édition, Magilano. Il se joue de 2 à 8 joueurs, à partir de 8 ans. Une partie dure entre 15 et 45 minutes.`,
        a2: `Composition du jeu`,
        a2p: `Le jeu se compose de 150 cartes dont les valeurs vont de –2 à +12.

La distribution des cartes est la suivante : les cartes de +1 à +12 sont présentes en dix exemplaires chacune. La carte –1 apparaît également dix fois, tandis que la carte 0 apparaît quinze fois et que la carte –2 n'apparaît que cinq fois.`,
        a3: `Gameplay Original`,
        a3p: ``,
        a31: `BUT DU JEU`,
        a31p: `Le jeu Skyjo se déroule en plusieurs manches et se termine dès qu'un joueur atteint 100 points ou plus. Le joueur ayant obtenu le moins de points remporte la partie.`,
        a32: `PRÉPARATION D'UNE MANCHE`,
        a32p: `Tout d'abord, chaque joueur reçoit 12 cartes distribuées face cachée. Ensuite, une carte de la pioche est placée face visible au milieu de la table : elle constitue le début de la pile de défausse. Les cartes restantes sont placées à côté, face cachée, et forment la pioche.

Chaque joueur dispose ses 12 cartes devant lui, en quatre colonnes de trois cartes, face cachée. Enfin, chaque joueur retourne face visible deux cartes de son choix.`,
        a33: `DÉBUT D'UNE MANCHE`,
        a33p: `Le joueur ayant obtenu la somme la plus élevée avec ses deux cartes visibles (total des points) commence la manche.

Exemple : le joueur A révèle un 12 et un –2. La somme obtenue est de 10. Le joueur B révèle un 4 et un 2. La somme obtenue est de 6. Comme le joueur A a révélé la somme la plus élevée, il commence la partie.`,
        a34: `DÉROULEMENT D'UNE MANCHE`,
        a34p: `À son tour, le joueur peut choisir de prendre la première carte visible de la défausse (choix 1) ou la première carte face cachée de la pioche (choix 2).

**Choix 1 : Prendre la première carte visible de la défausse**

Le joueur doit immédiatement échanger cette carte avec l'une de ses 12 cartes et la poser face visible. Il peut choisir librement parmi ses cartes visibles et cachées. Les cartes cachées ne doivent pas être regardées avant l'échange. La carte échangée est déposée face visible sur la pile de défausse.

**Choix 2 : Prendre la première carte face cachée de la pioche**

Le joueur peut regarder la carte et choisir s'il souhaite l'échanger contre l'une de ses cartes (cachées ou visibles) ou la défausser.

S'il souhaite conserver la carte tirée, il l'échange avec l'une de ses cartes, comme décrit ci-dessus dans le choix 1. S'il ne souhaite pas la conserver, il la dépose sur la pile de défausse et doit retourner face visible l'une de ses cartes.

Son tour est alors terminé et c'est au tour du joueur suivant, dans le sens des aiguilles d'une montre.

**Règle spéciale :** Si un joueur révèle ou place trois cartes identiques dans une même colonne, il se débarrasse de ces trois cartes en les plaçant sur la pile de défausse (rangée de cartes de valeur 9, figure 2).

Cette règle s'applique également lors du dernier tour d'une manche, lorsque toutes les cartes sont retournées et additionnées pour le décompte des points.

Si une colonne de trois cartes identiques est obtenue à la suite d'un échange avec une carte de la pioche ou de la défausse, les trois cartes identiques doivent toujours être déposées sur la pile de défausse après la carte échangée.`,
        a35: `FIN D'UNE MANCHE`,
        a35p: `Lorsqu'un joueur a révélé toutes ses cartes, il a joué son dernier tour. Tous les joueurs suivants jouent encore une fois afin de terminer le tour de table.`,
        a36: `DÉCOMPTE DES POINTS`,
        a36p: `Les joueurs ayant encore des cartes face cachée les retournent face visible. Chaque joueur calcule ensuite son total de points.

- Si le total de points est positif, il est ajouté au score des manches précédentes.
- Si le total de points est négatif, il est soustrait du score des manches précédentes.

Si le joueur qui a terminé la manche (le premier à avoir retourné toutes ses cartes) n'a pas obtenu strictement le plus petit nombre de points de cette manche, alors son total de points pour cette manche est doublé (figure 3).

**Attention :** cette règle ne s'applique qu'aux points positifs.

Exemple : le joueur A révèle toutes ses cartes et termine la manche. À la fin de la manche, il a obtenu 10 points, le joueur B en a 24 et le joueur C en a également 10. Le joueur A n'ayant pas obtenu strictement le plus petit nombre de points, son score est doublé et passe à 20 points.`,
        a37: `FIN DE LA PARTIE`,
        a37p: `À la fin de chaque manche, les points de chaque joueur sont ajoutés au score total obtenu lors des manches précédentes. La partie se termine dès qu'un joueur atteint 100 points ou plus. Le joueur ayant le score le plus faible remporte la partie.`,
        a4: `Ressources`,
        a4p: `- https://magilano.com/en/products/skyjo
- http://jeuxstrategieter.free.fr/Skyjo_complet.php`,

},




//--------------------------------------------------------------------






    ar: {
        email: "البريد الإلكتروني",
        publicLobbies: "الردهات العامة",
        searchLobbyName: "البحث بالاسم",
        matchStatus: "حالة المباراة",
        allStatuses: "الكل",
        waiting: "في الانتظار",
        playing: "مباراة جارية",
        finished: "مباراة منتهية",
        spaceInLobby: "أماكن متاحة",
        sortBy: "ترتيب حسب",
        newestFirst: "الأحدث أولًا",
        nameOrder: "الاسم (أبجديًا)",
        mostPlayers: "الأكثر لاعبين",
        refreshPublicLobbies: "تحديث الردهات العامة",
        refreshingLobbies: "جارٍ التحديث…",
        lobbyResults: "عدد النتائج:",
        players: "لاعبين",
        noPublicLobbies: "لا توجد ردهات عامة حاليًا.",
        noMatchingLobbies: "لا توجد ردهات تطابق بحثك.",
        lobbyPages: "صفحات الردهات العامة",
        page: "الصفحة",
        previousPage: "السابقة",
        nextPage: "التالية",
        noprofile: "لا تمتلك حسابات الضيوف ملفًا شخصيًا.",
        disconnected: "غير متصل",
        joining: "جارٍ الاتصال...",
        joined: " متصل ",
        you: "(أنت)",
        admin: "(المسؤول)",
        kick: "طرد",
        addBot: "إضافة روبوت",
        computerPlayer: "لاعب آلي",
        botPractice: "المباريات مع الروبوتات تدريبية ولا تمنح نقاط خبرة.",
        kicking: "جارٍ الطرد...",
        refreshPlayers: "تحديث قائمة اللاعبين",
        removedFromLobby: "قام المسؤول بإزالتك من الردهة.",
        guestIdentityExpired: "لم تعد هويتك كضيف مسجلة. يُرجى الانضمام مرة أخرى.",
        joinLobby: "انضم إلى الردهة",
        guestUsername: "اسم المستخدم كضيف",
        Username: "اسم المستخدم",
        winner: 'الفائز',
        finishedFirst: "أنهى المباراة في المركز الأول.",
        roundComplete: "انتهت الجولة.",
        finalTurns: "الأدوار الأخيرة",
        nextRound: "الجولة التالية",
        spectating: "أنت تشاهد المباراة. انضم إلى المباراة التالية للعب.",
        total: "المجموع",
        scoreHistory: "سجل النقاط",
        signIn: "تسجيل الدخول",
        signedInAs: "تم تسجيل الدخول باسم",
        cannotRefreshLobby: "تعذّر تحديث الردهة: فشل الاتصال بالخادم",
        revealCards: "اكشف بطاقتين من بطاقاتك.",
        registeredPlayers: "لاعبين مسجلين · المراجعة ",
        liveConnection: "الاتصال المباشر",
        discardAndReveal: "تخلّص من البطاقة واكشف بطاقة",
        heldCard: "البطاقة التي بحوزتك",
        takeDiscard: "سحب من المهملات",
        drawDeck: "كومة السحب",
        round: "الجولة",
        game: "ابدأ اللعبة",
        lang: "اللغة:",
        rights: "جميع الحقوق محفوظة",
        lobby: "الردهة",
        about: "حول اللعبة",
        privacy: "سياسة الخصوصية",
        terms: "شروط الاستخدام",
        back: "العودة إلى الردهة",
        home: "الرئيسية",
        board: "لوحة المتصدرين",
        profile: "الملف الشخصي",
        update: "آخر تحديث: 15 نوفمبر 2026",
        legalUpdate: "آخر تحديث في 10 ديسمبر 2026",

        // Privacy Policy
        pp1: "عن المشروع والتواصل",
        pp1p: `Jojo’s Sky مشروع تقييمي طوّره طلاب مدرسة 42 Paris. للاستفسار عن الخصوصية، راسل فريق المشروع عبر البريد الإلكتروني assabich@student.42.fr.`,
        pp2: "الحسابات واللعب",
        pp2p: `يختار الضيوف اسم عرض للعب. إذا أنشأت حسابًا، نخزّن بريدك الإلكتروني واسم المستخدم والصورة الرمزية التي اخترتها وبصمة رقمية لكلمة مرورك لإدارة حسابك. ونحفظ أيضًا نتائج المباريات المكتملة والإحصاءات المرتبطة بها للاعبين المسجّلين.
يستطيع اللاعبون الآخرون رؤية اسم العرض وصورتك الرمزية ونقاطك أثناء المباراة. وتُتاح أيضًا أسماء المستخدمين والصور الرمزية وترتيب اللاعبين المسجّلين من خلال واجهة برمجة التطبيقات العامة للترتيب.`,
        pp3: "ملفات تعريف الارتباط والتخزين في المتصفح",
        pp3p: `يُبقيك ملف تعريف ارتباط تسجيل الدخول متصلًا لمدة تصل إلى 14 يومًا من تسجيل الدخول، أو إلى أن تسجّل الخروج. ويخزّن متصفحك أيضًا معرّفًا للضيف ويتذكّر تفضيلاتك للغة والمظهر والصوت.`,
        pp4: "التخزين والاحتفاظ بالبيانات",
        pp4p: `تُحفظ غرف اللعب والمباريات الجارية في ذاكرة الخادم. وتبقى بيانات الحساب والنتائج المحفوظة في قاعدة البيانات إلى أن تُحذف. وقد تتضمن سجلات الخادم عناوين IP وتفاصيل الطلبات لتشغيل الخدمة وحمايتها.`,
        pp5: "حقوقك",
        pp5p: `تواصل مع فريق المشروع لطلب الوصول إلى بياناتك أو تصحيحها أو حذفها، أو لممارسة حقوق الخصوصية الأخرى التي تنطبق عليك. `,

        // Terms of Service
        ts1: "استخدام Jojo’s Sky",
        ts1p: `Jojo’s Sky مشروع طلابي مجاني أُنشئ لتقييم ft_transcendence في مدرسة 42. يمكنك اللعب بصفة ضيف أو إنشاء حساب. حافظ على سرية كلمة مرورك.`,
        ts2: "اللعب النزيه",
        ts2p: `احترم اللاعبين الآخرين والعب بنزاهة. يُحظر التحرّش وانتحال الهوية والغش وتعطيل المباريات عمدًا. قد تُعاد تهيئة النسخة التجريبية أو تُوقَف عن العمل.`,
        ts3: "التواصل",
        ts3p: `للاستفسار أو الإبلاغ عن مشكلة، راسلنا عبر البريد الإلكتروني assabich@student.42.fr.`,

        a1: `نبذة عن اللعبة`,
        a1p: `هذه اللعبة مستوحاة من لعبة الورق Skyjo [skiʒo]، وهي لعبة ألمانية صدرت سنة 2015. ابتكرها Alexander Bernhardt، وتتولى دار النشر الخاصة به Magilano إصدارها. يمكن لعبها من طرف 2 إلى 8 لاعبين، ابتداءً من سن 8 سنوات. وتتراوح مدة اللعب بين 15 و45 دقيقة.`,
        a2: `مكونات اللعبة`,
        a2p: `تتكون اللعبة من 150 بطاقة، تتراوح قيمها بين –2 و+12.

يتوزع عدد البطاقات على النحو التالي: توجد 10 بطاقات من كل قيمة من +1 إلى +12، بالإضافة إلى 10 بطاقات بقيمة –1. أما البطاقات ذات القيمة 0 فتوجد منها 15 بطاقة، في حين لا توجد سوى 5 بطاقات بقيمة –2.`,
        a3: `طريقة اللعب`,
        a3p: `تُلعب Skyjo على عدة جولات، وتنتهي بمجرد وصول أحد اللاعبين إلى 100 نقطة أو أكثر. ويفوز باللعبة اللاعب الذي يمتلك أقل مجموع من النقاط.`,
        a31: `التحضير للجولة`,
        a31p: `في البداية، يحصل كل لاعب على 12 بطاقة موزعة ووجهها إلى الأسفل. بعد ذلك، توضع بطاقة واحدة مكشوفة في وسط الطاولة لتشكّل بداية كومة البطاقات المستبعَدة. أما البطاقات المتبقية، فتوضع بجانبها ووجهها إلى الأسفل لتشكّل كومة السحب.

يرتب كل لاعب بطاقاته الاثنتي عشرة أمامه، بحيث تشكّل أربعة أعمدة، يحتوي كل عمود على ثلاث بطاقات مقلوبة. وأخيرًا، يختار كل لاعب بطاقتين ويكشف عنهما.`,
        a32: `بداية الجولة`,
        a32p: `يبدأ الجولة اللاعب الذي يحصل على أعلى مجموع من النقاط في البطاقتين المكشوفتين أمامه.

مثال: يكشف اللاعب A عن بطاقة بقيمة 12 وأخرى بقيمة –2، فيكون المجموع 10 نقاط. أما اللاعب B، فيكشف عن بطاقة بقيمة 4 وأخرى بقيمة 2، فيكون المجموع 6 نقاط. وبما أن مجموع اللاعب A هو الأعلى، فإنه يبدأ اللعب.`,
        a33: `سير الجولة`,
        a33p: `خلال دوره، يمكن للاعب الاختيار بين أخذ البطاقة المكشوفة الموجودة أعلى كومة البطاقات المستبعَدة (الخيار الأول)، أو سحب البطاقة المقلوبة الموجودة أعلى كومة السحب (الخيار الثاني).

**الخيار الأول: أخذ البطاقة المكشوفة من كومة البطاقات المستبعَدة**

يجب على اللاعب استبدال هذه البطاقة فورًا بإحدى بطاقاته الاثنتي عشرة، ووضع البطاقة الجديدة مكشوفة. ويمكنه الاختيار بحرية بين بطاقاته المكشوفة والمقلوبة. ولا يُسمح له بالنظر إلى البطاقات المقلوبة قبل إتمام عملية الاستبدال. بعد ذلك، توضع البطاقة التي تم استبدالها مكشوفة فوق كومة البطاقات المستبعَدة.

**الخيار الثاني: سحب البطاقة المقلوبة من كومة السحب**

يمكن للاعب النظر إلى البطاقة التي سحبها، ثم الاختيار بين استبدالها بإحدى بطاقاته (المكشوفة أو المقلوبة) أو التخلص منها.

إذا قرر الاحتفاظ بالبطاقة المسحوبة، فإنه يستبدلها بإحدى بطاقاته، وفقًا للطريقة الموضحة في الخيار الأول. أما إذا لم يرغب في الاحتفاظ بها، فيضعها مكشوفة فوق كومة البطاقات المستبعَدة، ويجب عليه عندئذٍ كشف إحدى بطاقاته المقلوبة.

ينتهي دور اللاعب بعد ذلك، وينتقل اللعب إلى اللاعب التالي في اتجاه عقارب الساعة.

**قاعدة خاصة:** إذا كشف اللاعب عن ثلاث بطاقات متطابقة أو وضع ثلاث بطاقات متطابقة في العمود نفسه، فإنه يتخلص من البطاقات الثلاث بوضعها فوق كومة البطاقات المستبعَدة (مجموعة البطاقات ذات القيمة 9، الشكل 2).

تنطبق هذه القاعدة أيضًا خلال الدور الأخير من الجولة، عندما تُكشف جميع البطاقات المتبقية ويُحسب مجموع النقاط.

إذا تكوّن عمود يحتوي على ثلاث بطاقات متطابقة نتيجة استبدال بطاقة بأخرى من كومة السحب أو كومة البطاقات المستبعَدة، فيجب التخلص من البطاقات الثلاث المتطابقة ووضعها فوق كومة البطاقات المستبعَدة بعد وضع البطاقة المستبدلة.`,
        a34: `نهاية الجولة`,
        a34p: `عندما يكشف أحد اللاعبين عن جميع بطاقاته، يكون قد لعب دوره الأخير. بعد ذلك، يلعب جميع اللاعبين الآخرين دورًا إضافيًا واحدًا لإكمال دورة اللعب.`,
        a35: `احتساب النقاط`,
        a35p: `يقوم اللاعبون الذين لا تزال لديهم بطاقات مقلوبة بكشفها. بعد ذلك، يحسب كل لاعب مجموع النقاط الموجود على بطاقاته.

- إذا كان مجموع النقاط موجبًا، يُضاف إلى مجموع نقاط اللاعب المتراكم من الجولات السابقة.
- إذا كان مجموع النقاط سالبًا، يُطرح من مجموع نقاط اللاعب المتراكم من الجولات السابقة.

إذا لم يكن اللاعب الذي أنهى الجولة (أي أول لاعب كشف جميع بطاقاته) صاحب أقل مجموع من النقاط بشكل صارم في تلك الجولة، فإن مجموع نقاطه في هذه الجولة يُضاعف (الشكل 3).

**ملاحظة مهمة:** تُطبّق هذه القاعدة على النقاط الموجبة فقط.

مثال: يكشف اللاعب A عن جميع بطاقاته وينهي الجولة. في نهاية الجولة، يحصل اللاعب A على 10 نقاط، واللاعب B على 24 نقطة، واللاعب C أيضًا على 10 نقاط. وبما أن اللاعب A لم يحصل على أقل مجموع من النقاط بشكل صارم، فإن نقاطه تُضاعف لتصبح 20 نقطة.`,
        a36: `نهاية اللعبة`,
        a36p: `في نهاية كل جولة، تُضاف نقاط كل لاعب إلى مجموع نقاطه المتراكم من الجولات السابقة. تنتهي اللعبة بمجرد وصول أحد اللاعبين إلى 100 نقطة أو أكثر. ويفوز اللاعب الذي يمتلك أقل مجموع من النقاط.`,
        a37: ``,
        a37p: ``,
        a4: `المصادر`,
        a4p: `- الموقع الرسمي للعبة
- القواعد الكاملة للعبة Skyjo`,
},
};

// Supported languages
export type Language = keyof typeof translations;

// Translation keys
export type TranslationKey = keyof typeof translations.en;
