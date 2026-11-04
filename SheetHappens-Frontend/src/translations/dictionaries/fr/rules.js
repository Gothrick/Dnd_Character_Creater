/**
 * French interface strings for the rules page (namespace "rules").
 *
 * @type {object}
 */
export default {
  contents: 'Sur cette page',
  hero: {
    eyebrow: 'DUNGEONS & DRAGONS · GUIDE RAPIDE',
    title: "Les règles derrière l'aventure.",
    description:
      "Donjons & Dragons est une histoire partagée où vous prenez des décisions, décrivez vos actions et laissez les dés trancher quand l'issue est incertaine. Voici l'essentiel pour commencer à jouer en confiance.",
  },
  intro: {
    kicker: "L'IDÉE CENTRALE",
    title: "Une conversation portée par l'imagination",
    description:
      "Une personne, le maître du donjon, décrit le monde et interprète ses habitants. Les autres joueurs contrôlent chacun un héros. Il n'y a pas une seule façon de gagner : la table construit l'histoire ensemble, avec quelques règles qui rendent les choix importants et équitables.",
    pills: ['Décrire', 'Choisir', 'Lancer', 'Découvrir'],
  },
  sections: {
    theGame: {
      kicker: '01 · LA TABLE',
      title: 'Comment fonctionne le jeu',
      description:
        "Une partie alterne entre description, décisions et conséquences. Le maître du donjon présente la scène ; vous dites ce que fait votre personnage ; les règles servent à résoudre les moments incertains.",
      cards: [
        { icon: 'MD', title: 'Le maître du donjon', description: 'Il décrit le monde, interprète les alliés et les ennemis, présente les défis et arbitre les règles.' },
        { icon: 'PJ', title: 'Les joueurs', description: "Chaque joueur parle et agit pour un personnage, en faisant des choix qui façonnent l'aventure commune." },
        { icon: '✦', title: 'La fiction', description: "Dites d'abord ce que votre personnage tente de faire, puis pensez aux chiffres. L'histoire passe en premier ; la fiche la soutient." },
      ],
    },
    theD20: {
      kicker: '02 · LE JET PRINCIPAL',
      title: 'Quand lancer un d20 ?',
      description:
        "Lancez un dé quand une action peut réellement réussir ou échouer. Ajoutez le modificateur de caractéristique approprié et, si votre personnage est formé, son bonus de maîtrise. Comparez ensuite le total à un nombre cible.",
      cards: [
        { icon: 'd20', title: 'Tests de caractéristique', description: "Utilisez une caractéristique et parfois une compétence pour surmonter un obstacle : vous faufiler, vous souvenir d'un savoir ou escalader un mur." },
        { icon: '⚔', title: "Jets d'attaque", description: "Lancez contre la classe d'armure d'une cible. Atteignez-la ou dépassez-la pour toucher, puis lancez les dés de dégâts." },
        { icon: '♢', title: 'Jets de sauvegarde', description: "Lancez pour résister à un danger comme un sort, un piège, un poison ou le souffle d'un dragon." },
      ],
      steps: [
        { title: 'Lancez le d20', description: "Commencez par le dé à vingt faces : c'est la part incertaine de la tentative." },
        { title: 'Ajoutez les modificateurs', description: 'Ajoutez le modificateur de caractéristique et la maîtrise si les règles indiquent que vous la possédez.' },
        { title: 'Comparez le total', description: 'Atteignez ou dépassez la difficulté (DD) ou la classe d’armure (CA) pour réussir.' },
      ],
    },
    combat: {
      kicker: '03 · DANS LA MÊLÉE',
      title: 'Le combat en rounds de six secondes',
      description:
        "Le combat donne à chacun un tour clair. Lancez l'initiative pour déterminer l'ordre, puis jouez un tour par round. Un round représente environ six secondes dans le monde du jeu.",
      cards: [
        { icon: '⚡', title: 'Votre tour', description: "À votre tour, vous pouvez généralement vous déplacer et effectuer une action. Certains personnages disposent aussi d'une action bonus, d'une réaction ou d'attaques supplémentaires." },
        { icon: '↗', title: 'Votre action', description: "Attaquer, lancer un sort, Foncer, Se désengager, Esquiver, Aider, Se cacher, Chercher ou utiliser un objet. Vos capacités ajoutent d'autres options." },
        { icon: '❤', title: 'Points de vie', description: "Les dégâts réduisent les points de vie. À 0, un personnage tombe inconscient et doit effectuer des jets de sauvegarde contre la mort." },
      ],
    },
    yourCharacter: {
      kicker: '04 · VOTRE HÉROS',
      title: "Que contient une fiche de personnage ?",
      description:
        "Votre fiche est un portrait compact de ce que votre héros sait faire, de sa façon d'affronter le danger et de ce qui le rend unique. Sheet Happens calcule les valeurs dérivées pour vous laisser vous concentrer sur vos choix.",
      cards: [
        { icon: 'FOR', title: 'Caractéristiques', description: 'Force, Dextérité, Constitution, Intelligence, Sagesse et Charisme décrivent les talents fondamentaux de votre héros.' },
        { icon: '✚', title: 'Maîtrises', description: "La maîtrise des compétences, outils, armes, armures et jets de sauvegarde permet d'ajouter votre bonus là où il s'applique." },
        { icon: '★', title: 'Espèce et classe', description: "Votre espèce et votre classe fournissent des traits, de l'équipement, des sorts et des capacités qui définissent votre façon d'aventurer." },
      ],
    },
    levelingUp: {
      kicker: '05 · PROGRESSION',
      title: 'Progresser du niveau 1 au niveau 5',
      description:
        "Quand votre personnage gagne de l'expérience, son bonus de maîtrise progresse et sa classe débloque de nouvelles capacités. À certains niveaux, vous pouvez améliorer vos caractéristiques ou choisir un don, selon les règles de votre classe.",
      cards: [
        { icon: '+1', title: 'Plus de possibilités', description: 'Capacités de classe, sorts, points de vie et parfois attaques supplémentaires rendent votre héros plus polyvalent.' },
        { icon: '▲', title: 'Des choix importants', description: "Monter de niveau, ce n'est pas seulement augmenter un chiffre : c'est décider comment votre personnage évolue." },
        { icon: '∞', title: "L'histoire continue", description: "Les règles décrivent ce que votre personnage peut faire ; la table décide de la place de ces capacités dans l'histoire." },
      ],
    },
  },
  next: {
    kicker: 'PRÊT À JOUER ?',
    title: 'Créez un personnage en gardant les règles en tête.',
    description: 'Choisissez une espèce, une classe, des caractéristiques, des compétences et des armes. Sheet Happens rend les calculs visibles et signale les choix à vérifier.',
    cta: 'Créer un personnage',
    source: 'Lire les règles gratuites sur D&D Beyond ↗',
  },
};
