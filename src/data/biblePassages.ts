export interface BibleVerse {
  verse: number;
  text: string;
}

export interface PresetBiblePassage {
  id: string;
  reference: string;
  title: string;
  weekRef: number;
  translation: string;
  verses: BibleVerse[];
}

// Public-domain World English Bible (WEB) excerpts aligned with the 12-week curriculum
export const PRESET_BIBLE_PASSAGES: PresetBiblePassage[] = [
  {
    id: 'phil-2-5-11',
    reference: 'Philippians 2:5–11',
    title: 'The Humility & Exaltation of Christ',
    weekRef: 5,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 5, text: 'Have this in your mind, which was also in Christ Jesus,' },
      { verse: 6, text: 'who, existing in the form of God, didn’t consider equality with God a thing to be grasped,' },
      { verse: 7, text: 'but emptied himself, taking the form of a servant, being made in the likeness of men.' },
      { verse: 8, text: 'And being found in human form, he humbled himself, becoming obedient to the point of death, yes, the death of the cross.' },
      { verse: 9, text: 'Therefore God also highly exalted him, and gave to him the name which is above every name,' },
      { verse: 10, text: 'that at the name of Jesus every knee should bow, of those in heaven, those on earth, and those under the earth,' },
      { verse: 11, text: 'and that every tongue should confess that Jesus Christ is Lord, to the glory of God the Father.' },
    ],
  },
  {
    id: 'rom-5-1-11',
    reference: 'Romans 5:1–11',
    title: 'Peace & Reconciliation Through Christ',
    weekRef: 6,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: 'Being therefore justified by faith, we have peace with God through our Lord Jesus Christ;' },
      { verse: 2, text: 'through whom we also have our access by faith into this grace in which we stand. We rejoice in hope of the glory of God.' },
      { verse: 3, text: 'Not only this, but we also rejoice in our sufferings, knowing that suffering produces perseverance;' },
      { verse: 4, text: 'and perseverance, proven character; and proven character, hope:' },
      { verse: 5, text: 'and hope doesn’t disappoint us, because God’s love has been poured into our hearts through the Holy Spirit who was given to us.' },
      { verse: 6, text: 'For while we were yet weak, at the right time Christ died for the ungodly.' },
      { verse: 7, text: 'For one will hardly die for a righteous man. Yet perhaps for a good person someone would even dare to die.' },
      { verse: 8, text: 'But God commends his own love toward us, in that while we were yet sinners, Christ died for us.' },
      { verse: 9, text: 'Much more then, being now justified by his blood, we will be saved from God’s wrath through him.' },
      { verse: 10, text: 'For if while we were enemies, we were reconciled to God through the death of his Son, much more, being reconciled, we will be saved by his life.' },
      { verse: 11, text: 'Not only so, but we also rejoice in God through our Lord Jesus Christ, through whom we have now received the reconciliation.' },
    ],
  },
  {
    id: 'john-1-1-18',
    reference: 'John 1:1–18',
    title: 'The Word Became Flesh',
    weekRef: 3,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
      { verse: 2, text: 'The same was in the beginning with God.' },
      { verse: 3, text: 'All things were made through him. Without him, nothing was made that has been made.' },
      { verse: 4, text: 'In him was life, and the life was the light of men.' },
      { verse: 5, text: 'The light shines in the darkness, and the darkness hasn’t overcome it.' },
      { verse: 9, text: 'The true light that enlightens everyone was coming into the world.' },
      { verse: 10, text: 'He was in the world, and the world was made through him, and the world didn’t recognize him.' },
      { verse: 11, text: 'He came to his own, and those who were his own didn’t receive him.' },
      { verse: 12, text: 'But as many as received him, to them he gave the right to become God’s children, to those who believe in his name:' },
      { verse: 13, text: 'who were born, not of blood, nor of the will of the flesh, nor of the will of man, but of God.' },
      { verse: 14, text: 'The Word became flesh and lived among us. We saw his glory, such glory as of the only born Son of the Father, full of grace and truth.' },
      { verse: 16, text: 'From his fullness we all received grace upon grace.' },
      { verse: 17, text: 'For the law was given through Moses. Grace and truth were realized through Jesus Christ.' },
      { verse: 18, text: 'No one has seen God at any time. The only born Son, who is in the bosom of the Father, has declared him.' },
    ],
  },
  {
    id: 'psalm-23',
    reference: 'Psalm 23:1–6',
    title: 'The Lord Is My Shepherd',
    weekRef: 2,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: 'Yahweh is my shepherd; I shall lack nothing.' },
      { verse: 2, text: 'He makes me lie down in green pastures. He leads me beside still waters.' },
      { verse: 3, text: 'He restores my soul. He guides me in the paths of righteousness for his name’s sake.' },
      { verse: 4, text: 'Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me. Your rod and your staff, they comfort me.' },
      { verse: 5, text: 'You prepare a table before me in the presence of my enemies. You anoint my head with oil. My cup runs over.' },
      { verse: 6, text: 'Surely goodness and loving kindness shall follow me all the days of my life, and I will dwell in Yahweh’s house forever.' },
    ],
  },
  {
    id: 'col-1-15-20',
    reference: 'Colossians 1:15–20',
    title: 'The Supremacy of the Son',
    weekRef: 5,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 15, text: 'He is the image of the invisible God, the firstborn of all creation.' },
      { verse: 16, text: 'For by him all things were created in the heavens and on the earth, visible things and invisible things, whether thrones or dominions or principalities or powers. All things have been created through him and for him.' },
      { verse: 17, text: 'He is before all things, and in him all things are held together.' },
      { verse: 18, text: 'He is the head of the body, the assembly, who is the beginning, the firstborn from the dead, that in all things he might have the preeminence.' },
      { verse: 19, text: 'For all the fullness was pleased to dwell in him,' },
      { verse: 20, text: 'and through him to reconcile all things to himself by him, whether things on the earth or things in the heavens, having made peace through the blood of his cross.' },
    ],
  },
  {
    id: 'rom-3-21-26',
    reference: 'Romans 3:21–26',
    title: 'The Righteousness of God Revealed',
    weekRef: 3,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 21, text: 'But now apart from the law, a righteousness of God has been revealed, being testified by the law and the prophets;' },
      { verse: 22, text: 'even the righteousness of God through faith in Jesus Christ to all and on all those who believe. For there is no distinction,' },
      { verse: 23, text: 'for all have sinned, and fall short of the glory of God;' },
      { verse: 24, text: 'being justified freely by his grace through the redemption that is in Christ Jesus,' },
      { verse: 25, text: 'whom God sent to be an atoning sacrifice, through faith in his blood, for a demonstration of his righteousness through the passing over of prior sins, in God’s forbearance;' },
      { verse: 26, text: 'to demonstrate his righteousness at this present time, that he might himself be just and the justifier of him who has faith in Jesus.' },
    ],
  },
  {
    id: 'neh-8-1-8',
    reference: 'Nehemiah 8:1–8',
    title: 'Reading & Giving the Sense of Scripture',
    weekRef: 10,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: 'All the people gathered themselves together as one man into the wide place that was in front of the water gate; and they spoke to Ezra the scribe to bring the book of the law of Moses, which Yahweh had commanded to Israel.' },
      { verse: 2, text: 'Ezra the priest brought the law before the assembly, both men and women, and all who could hear with understanding, on the first day of the seventh month.' },
      { verse: 3, text: 'He read from it before the wide place that was in front of the water gate from early morning until midday, in the presence of the men and the women, and of those who could understand. The ears of all the people were attentive to the book of the law.' },
      { verse: 5, text: 'Ezra opened the book in the sight of all the people (for he was above all the people), and when he opened it, all the people stood up.' },
      { verse: 6, text: 'Then Ezra blessed Yahweh, the great God. All the people answered, “Amen, Amen,” with the lifting up of their hands. They bowed their heads, and worshiped Yahweh with their faces to the ground.' },
      { verse: 8, text: 'They read in the book, in the law of God, distinctly; and they gave the sense, so that they understood the reading.' },
    ],
  },
  {
    id: 'gen-12-1-9',
    reference: 'Genesis 12:1–9',
    title: 'The Call & Covenant of Abram',
    weekRef: 2,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: 'Now Yahweh said to Abram, “Leave your country, and your relatives, and your father’s house, and go to the land that I will show you.' },
      { verse: 2, text: 'I will make of you a great nation. I will bless you and make your name great. You will be a blessing.' },
      { verse: 3, text: 'I will bless those who bless you, and I will curse him who treats you with contempt. All the families of the earth will be blessed through you.”' },
      { verse: 4, text: 'So Abram went, as Yahweh had spoken to him. Lot went with him. Abram was seventy-five years old when he departed out of Haran.' },
      { verse: 7, text: 'Yahweh appeared to Abram and said, “I will give this land to your offspring.” He built an altar there to Yahweh, who had appeared to him.' },
    ],
  },
  {
    id: 'isa-53-1-12',
    reference: 'Isaiah 53:1–12',
    title: 'The Suffering Servant',
    weekRef: 2,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: 'Who has believed our message? To whom has the arm of Yahweh been revealed?' },
      { verse: 3, text: 'He was despised and rejected by men, a man of suffering and acquainted with disease. He was despised as one from whom men hide their face; and we didn’t respect him.' },
      { verse: 4, text: 'Surely he has borne our sickness and carried our suffering; yet we considered him plagued, struck by God, and afflicted.' },
      { verse: 5, text: 'But he was pierced for our transgressions. He was crushed for our iniquities. The punishment that brought our peace was on him; and by his wounds we are healed.' },
      { verse: 6, text: 'All we like sheep have gone astray. Everyone has turned to his own way; and Yahweh has laid on him the iniquity of us all.' },
      { verse: 10, text: 'Yet it pleased Yahweh to bruise him. He has caused him to suffer. When you make his soul an offering for sin, he will see his offspring. He will prolong his days and Yahweh’s pleasure will prosper in his hand.' },
      { verse: 11, text: 'After the suffering of his soul, he will see the light and be satisfied. My righteous servant will justify many by the knowledge of himself; and he will bear their iniquities.' },
    ],
  },
  {
    id: 'heb-5-7-9',
    reference: 'Hebrews 1:1–3 & 5:7–9',
    title: 'Divine Son & Sympathetic High Priest',
    weekRef: 6,
    translation: 'WEB (Public Domain)',
    verses: [
      { verse: 1, text: '(1:1) God, having in the past spoken to the fathers through the prophets at many times and in various ways,' },
      { verse: 2, text: '(1:2) has at the end of these days spoken to us by his Son, whom he appointed heir of all things, through whom also he made the worlds.' },
      { verse: 3, text: '(1:3) His Son is the radiance of his glory, the very image of his substance, and upholding all things by the word of his power, when he had by himself purified us of our sins, sat down on the right hand of the Majesty on high.' },
      { verse: 7, text: '(5:7) He, in the days of his flesh, having offered up prayers and petitions with strong crying and tears to him who was able to save him from death, and having been heard for his godly fear,' },
      { verse: 8, text: '(5:8) though he was a Son, yet learned obedience by the things which he suffered.' },
      { verse: 9, text: '(5:9) Having been made perfect, he became to all of those who obey him the author of eternal salvation.' },
    ],
  },
];
