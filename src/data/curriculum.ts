import { Discipline, WeekCurriculum } from '../types/seminary';

export const DISCIPLINES: Discipline[] = [
  'Biblical Studies',
  'Biblical Languages',
  'Systematic Theology',
  'Church History',
  'Practical Theology',
  'Ethics & Capstone',
];

export const STUDY_RHYTHM_BLOCKS = [
  {
    key: 'reading' as const,
    label: 'Primary Reading',
    hours: 2.0,
    description: 'Slow, attentive reading of Scripture passages, creeds, and primary theological texts.',
  },
  {
    key: 'language' as const,
    label: 'Language & Context',
    hours: 2.0,
    description: 'Historical-grammatical background, lexical analysis, and covenantal or canonical placement.',
  },
  {
    key: 'comparative' as const,
    label: 'Comparative Analysis',
    hours: 1.5,
    description: 'Cross-referencing Christian traditions, historical councils, and contrasting interpretive lenses.',
  },
  {
    key: 'synthesis' as const,
    label: 'Synthesis Output',
    hours: 1.5,
    description: 'Drafting the weekly written artifact, reflection, chart, or sermon outline in your Research Vault.',
  },
];

export const CURRICULUM: WeekCurriculum[] = [
  {
    week: 1,
    title: 'Hermeneutics & Inspiration',
    discipline: 'Biblical Studies',
    targetHours: 7,
    summary:
      'Establish disciplined exegetical habits by studying literary genres, historical-grammatical interpretation, canonical formation, and the classical doctrines of Scripture’s authority and clarity.',
    topics: [
      'Literary genre rules (narrative, law, poetry, prophecy, epistle, apocalyptic)',
      'Historical-grammatical method vs. allegorical and reader-response approaches',
      'Canon formation, inspiration (theopneustos), and manuscript reliability',
      'Authority, sufficiency, and perspicuity (clarity) of Scripture',
    ],
    readings: [
      { id: 'w1-r1', label: '2 Timothy 3:14–17', type: 'Scripture' },
      { id: 'w1-r2', label: 'Luke 24:25–49', type: 'Scripture' },
      { id: 'w1-r3', label: 'Gordon Fee & Douglas Stuart, How to Read the Bible for All Its Worth (Ch. 1–2)', type: 'Primary Text' },
    ],
    keyTerms: ['Theopneustos', 'Exegesis vs. Eisegesis', 'Historical-Grammatical Method', 'Canonical Context', 'Perspicuity'],
    output: 'One-page interpretive method guide',
  },
  {
    week: 2,
    title: 'Old Testament Survey',
    discipline: 'Biblical Studies',
    targetHours: 7,
    summary:
      'Trace the redemptive-historical arc of the Hebrew Scriptures from creation and covenant promises through the Torah, the worship of Israel, wisdom reflection, and prophetic hope.',
    topics: [
      'Creation, image of God, fall, and primeval history',
      'Biblical covenants: Noahic, Abrahamic, Mosaic, and Davidic',
      'Structure and theology of the Torah (Pentateuch)',
      'Psalms, Hebrew wisdom literature, and the prophetic office',
    ],
    readings: [
      { id: 'w2-r1', label: 'Genesis 12:1–9 (Abrahamic Promise)', type: 'Scripture' },
      { id: 'w2-r2', label: 'Exodus 19–20 (Sinai Covenant & Decalogue)', type: 'Scripture' },
      { id: 'w2-r3', label: '2 Samuel 7 (Davidic Covenant)', type: 'Scripture' },
      { id: 'w2-r4', label: 'Psalm 23 (Shepherd Liturgy)', type: 'Scripture' },
      { id: 'w2-r5', label: 'Isaiah 53 (Suffering Servant)', type: 'Scripture' },
    ],
    keyTerms: ['Berith (Covenant)', 'Torah', 'Messianic Promise', 'Theodicy', 'Prophetic Lawsuit'],
    output: 'Covenant timeline from Genesis to Malachi',
  },
  {
    week: 3,
    title: 'New Testament Survey',
    discipline: 'Biblical Studies',
    targetHours: 7,
    summary:
      'Situate the Gospels, Acts, Epistles, and Revelation within Second Temple Judaism and the Greco-Roman world, observing each writer’s distinct theological portrait of Jesus and the early church.',
    topics: [
      'Second Temple Judaism, Roman imperial context, and Jewish sects',
      'The Synoptic Gospels (Matthew, Mark, Luke) vs. the Gospel of John',
      'Acts and the Spirit-empowered mission from Jerusalem to Rome',
      'Pauline epistles, General epistles, and Jewish-Christian apocalyptic literature',
    ],
    readings: [
      { id: 'w3-r1', label: 'Mark 1:1–15 (Inauguration of the Kingdom)', type: 'Scripture' },
      { id: 'w3-r2', label: 'John 1:1–18 (The Prologue of the Word)', type: 'Scripture' },
      { id: 'w3-r3', label: 'Romans 3:21–26 (Righteousness & Justification)', type: 'Scripture' },
      { id: 'w3-r4', label: 'Revelation 21:1–8 (New Heaven and New Earth)', type: 'Scripture' },
    ],
    keyTerms: ['Second Temple Judaism', 'Synoptic Problem', 'Kingdom of God', 'Justification', 'Apocalyptic'],
    output: 'Four-Gospel comparison chart',
  },
  {
    week: 4,
    title: 'Biblical Languages Intro',
    discipline: 'Biblical Languages',
    targetHours: 7,
    summary:
      'Build literacy in Biblical Hebrew and Koine Greek scripts, master sound lexical study methods, avoid common exegetical fallacies, and examine four foundational theological terms in context.',
    topics: [
      'Biblical Hebrew and Koine Greek alphabets, transliteration, and vowel systems',
      'Common lexical fallacies (root fallacy, illegitimate totality transfer, anachronism)',
      'Responsible word study methodology using semantic range and context',
      'Key term studies: chesed (Exod 34:6), shalom (Isa 9:6), logos (John 1:1), dikaiosyne (Rom 1:17)',
    ],
    readings: [
      { id: 'w4-r1', label: 'Exodus 34:6 — Lexical Study: chesed (חֶסֶד)', type: 'Lexical Study' },
      { id: 'w4-r2', label: 'Isaiah 9:6 — Lexical Study: shalom (שָׁלוֹם)', type: 'Lexical Study' },
      { id: 'w4-r3', label: 'John 1:1 — Lexical Study: logos (λόγος)', type: 'Lexical Study' },
      { id: 'w4-r4', label: 'Romans 1:17 — Lexical Study: dikaiosyne (δικαιοσύνη)', type: 'Lexical Study' },
    ],
    keyTerms: ['Chesed', 'Shalom', 'Logos', 'Dikaiosyne', 'Semantic Range', 'Root Fallacy'],
    output: 'Two 250-word lexical studies',
    checkpoint: {
      number: 1,
      title: 'Mastery Checkpoint #1',
      prompt: 'Deliver or record a clear 5-minute Bible storyline summary tracing Creation, Fall, Israel’s Covenants, Christ, the Church, and New Creation.',
    },
  },
  {
    week: 5,
    title: 'Theology Proper & Christology I',
    discipline: 'Systematic Theology',
    targetHours: 7,
    summary:
      'Examine the classical attributes of God, Trinitarian monotheism, the mystery of the Incarnation, and the methodological tension between High ("from above") and Low ("from below") Christology.',
    topics: [
      'Communicable and incommunicable attributes of God (aseity, holiness, love, immutability)',
      'Biblical foundations and Nicene grammar of the Trinity (one ousia, three hypostases)',
      'The Incarnation and eternal generation of the Son',
      'High ("from above") vs. Low ("from below") Christology in the New Testament',
    ],
    readings: [
      { id: 'w5-r1', label: 'Colossians 1:15–20 (Supremacy of the Son)', type: 'Scripture' },
      { id: 'w5-r2', label: 'Philippians 2:5–11 (The Carmen Christi)', type: 'Scripture' },
      { id: 'w5-r3', label: 'Acts 2:22–36 (Peter’s Pentecost Proclamation)', type: 'Scripture' },
      { id: 'w5-r4', label: 'The Nicene-Constantinopolitan Creed (325/381 AD)', type: 'Creed' },
    ],
    keyTerms: ['Homoousios', 'Trinity', 'High Christology', 'Low Christology', 'Kenosis'],
    output: 'High vs. Low Christology passage table',
  },
  {
    week: 6,
    title: 'Christology II & Soteriology',
    discipline: 'Systematic Theology',
    targetHours: 7,
    summary:
      'Synthesize the Chalcedonian confession of Christ’s two natures with the saving work of the cross and resurrection across classical atonement models and doctrines of grace.',
    topics: [
      'Hypostatic union and the four Chalcedonian boundaries (451 AD)',
      'The person and work of Christ: Prophet, Priest, and King (munus triplex)',
      'Atonement models: Christus Victor, penal/vicarious substitution, and moral influence',
      'Grace, faith, union with Christ, and the order of salvation',
    ],
    readings: [
      { id: 'w6-r1', label: 'Hebrews 1:1–3 & 5:7–9 (Divine Son and Sympathetic High Priest)', type: 'Scripture' },
      { id: 'w6-r2', label: 'Romans 5:1–11 (Reconciliation & Justification by Faith)', type: 'Scripture' },
      { id: 'w6-r3', label: 'The Chalcedonian Definition (451 AD)', type: 'Creed' },
      { id: 'w6-r4', label: 'Athanasius of Alexandria, On the Incarnation', type: 'Primary Text' },
    ],
    keyTerms: ['Hypostatic Union', 'Soteriology', 'Christus Victor', 'Penal Substitution', 'Munus Triplex'],
    output: '500-word synthesis on why full divinity & full humanity matter for atonement',
  },
  {
    week: 7,
    title: 'Pneumatology, Ecclesiology & Eschatology',
    discipline: 'Systematic Theology',
    targetHours: 7,
    summary:
      'Study the person and sanctifying work of the Holy Spirit, the nature and sacramental practices of the Church, and the major Christian frameworks for hope and the consummation of history.',
    topics: [
      'Personhood, divinity, and indwelling ministry of the Holy Spirit',
      'Spiritual gifts, fruit of the Spirit, and sanctification across traditions',
      'Nature, marks, governance, and ordinances/sacraments of the Church',
      'Major eschatological views: inaugurated eschatology, millennium frameworks, bodily resurrection',
    ],
    readings: [
      { id: 'w7-r1', label: 'John 14:15–27 (Promise of the Paraclete)', type: 'Scripture' },
      { id: 'w7-r2', label: '1 Corinthians 12–14 (Spiritual Gifts & Love in the Assembly)', type: 'Scripture' },
      { id: 'w7-r3', label: 'Ephesians 4:1–16 (Unity and Maturity of the Body)', type: 'Scripture' },
      { id: 'w7-r4', label: '1 Thessalonians 4:13–5:11 (Parousia & Christian Hope)', type: 'Scripture' },
    ],
    keyTerms: ['Pneumatology', 'Paraclete', 'Ecclesiology', 'Eschatology', 'Inaugurated Eschatology'],
    output: 'Multi-tradition matrix on Spirit & church',
  },
  {
    week: 8,
    title: 'Early & Medieval Church History',
    discipline: 'Church History',
    targetHours: 7,
    summary:
      'Follow Christianity from the Apostolic Fathers and Roman persecution through imperial legalization, desert monasticism, the East–West Schism of 1054, and medieval scholastic synthesis.',
    topics: [
      'Apostolic Fathers, early apologists, and the theology of martyrdom',
      'Constantine, the Edict of Milan (313 AD), and ecumenical councils',
      'Desert monasticism, Benedictine rule, and Augustinian theology',
      'The Great Schism (1054 AD), Anselm, Thomas Aquinas, and high medieval scholasticism',
    ],
    readings: [
      { id: 'w8-r1', label: 'Ignatius of Antioch, Epistles (Ephesians & Romans)', type: 'Primary Text' },
      { id: 'w8-r2', label: 'Augustine of Hippo, Confessions (Books 1 & 8)', type: 'Primary Text' },
    ],
    keyTerms: ['Apostolic Fathers', 'Constantinian Shift', 'Monasticism', 'Great Schism (1054)', 'Scholasticism'],
    output: 'Chronological briefing card (100–1500 AD)',
    checkpoint: {
      number: 2,
      title: 'Mastery Checkpoint #2',
      prompt: 'Contrast High ("from above") and Low ("from below") Christology from Scripture and explain what Nicaea (325 AD) and Chalcedon (451 AD) safeguarded.',
    },
  },
  {
    week: 9,
    title: 'Reformation & Global Christianity',
    discipline: 'Church History',
    targetHours: 7,
    summary:
      'Survey the sixteenth-century Protestant and Catholic Reformations, subsequent evangelical renewals, the birth of modern Pentecostalism, and the demographic center of Christianity in the Global South.',
    topics: [
      'Martin Luther, John Calvin, Ulrich Zwingli, and the Radical Reformation (Anabaptists)',
      'Catholic Counter-Reformation and the Council of Trent',
      'Pietism, the Wesleyan revivals, and the Great Awakenings',
      'Azusa Street (1906), global Pentecostalism, and Christianity in the Global South',
    ],
    readings: [
      { id: 'w9-r1', label: 'Martin Luther, On Christian Liberty (1520)', type: 'Primary Text' },
      { id: 'w9-r2', label: 'John Wesley, Sermon on Christian Perfection', type: 'Primary Text' },
    ],
    keyTerms: ['Sola Fide', 'Sola Scriptura', 'Anabaptists', 'Counter-Reformation', 'Azusa Street (1906)'],
    output: 'Two-page denominational roots map',
  },
  {
    week: 10,
    title: 'Homiletics & Public Teaching',
    discipline: 'Practical Theology',
    targetHours: 7,
    summary:
      'Bridge rigorous biblical exegesis to faithful, clear public communication by distilling a passage’s central "big idea" and structuring gospel-centered application without moralism.',
    topics: [
      'Moving from exegetical meaning to homiletical structure',
      'Identifying the exegetical subject, complement, and preaching "big idea"',
      'Designing a coherent 3-point teaching or sermon outline',
      'Christ-centered application without legalism or therapeutic moralism',
    ],
    readings: [
      { id: 'w10-r1', label: 'Nehemiah 8:1–8 (Reading and Giving the Sense of the Law)', type: 'Scripture' },
      { id: 'w10-r2', label: 'Haddon Robinson, Biblical Preaching (Ch. 1–4)', type: 'Primary Text' },
    ],
    keyTerms: ['Homiletics', 'Big Idea', 'Expository Preaching', 'Indicative & Imperative', 'Moralism'],
    output: 'Complete 3-point teaching/sermon outline from a Week 2–6 passage',
  },
  {
    week: 11,
    title: 'Pastoral Care & Soul Theology',
    discipline: 'Practical Theology',
    targetHours: 7,
    summary:
      'Cultivate compassionate, ethically bounded pastoral presence in seasons of grief, lament, and crisis, pairing biblical theology of suffering with wise clinical referral boundaries.',
    topics: [
      'Biblical lament, suffering, and presence in grief (theology of the cross)',
      'Active listening, reflective questioning, and resisting premature platitudes',
      'Crisis boundaries, mandatory reporting awareness, and clinical counseling referrals',
      'Spiritual direction, rhythm of life, and resilient community formation',
    ],
    readings: [
      { id: 'w11-r1', label: 'Job 1–2 (Loss, Integrity, and Silent Presence)', type: 'Scripture' },
      { id: 'w11-r2', label: '2 Corinthians 1:3–11 (The God of All Comfort)', type: 'Scripture' },
      { id: 'w11-r3', label: 'Psalm 88 (Unresolved Lament)', type: 'Scripture' },
    ],
    keyTerms: ['Lament', 'Theology of Suffering', 'Active Listening', 'Pastoral Boundaries', 'Soul Care'],
    output: 'Written pastoral care response plan for a real-life scenario',
  },
  {
    week: 12,
    title: 'Ethics, Apologetics & Capstone',
    discipline: 'Ethics & Capstone',
    targetHours: 7,
    summary:
      'Integrate moral reasoning, gracious intellectual engagement with skepticism, and vocational faithfulness into a culminating personal statement of faith grounded in Scripture and historic creeds.',
    topics: [
      'Christian ethical frameworks: natural law, divine command, and virtue ethics',
      'Engaging modern skepticism, cultural plausibility structures, and the problem of evil',
      'Faith, work, justice, and public vocation',
      'Synthesizing biblical, historical, and systematic convictions into a coherent confession',
    ],
    readings: [
      { id: 'w12-r1', label: 'Micah 6:8 (Justice, Mercy, and Humble Walking)', type: 'Scripture' },
      { id: 'w12-r2', label: 'Acts 17:16–34 (Paul at the Areopagus)', type: 'Scripture' },
      { id: 'w12-r3', label: 'Matthew 25:31–46 (Ethics of the Kingdom)', type: 'Scripture' },
      { id: 'w12-r4', label: 'C.S. Lewis, Mere Christianity (Books II–III)', type: 'Primary Text' },
    ],
    keyTerms: ['Natural Law', 'Virtue Ethics', 'Divine Command', 'Apologetics', 'Vocation'],
    output: '1,200-word personal statement of faith citing Scripture and 2 creeds',
    checkpoint: {
      number: 3,
      title: 'Mastery Checkpoint #3',
      prompt: 'Deliver your Week 10 sermon/teaching outline aloud and finalize your 1,200-word personal statement of faith citing Scripture and two historic creeds.',
    },
  },
];

export function getDisciplineTargetHours(): Record<Discipline, number> {
  const totals: Record<Discipline, number> = {
    'Biblical Studies': 0,
    'Biblical Languages': 0,
    'Systematic Theology': 0,
    'Church History': 0,
    'Practical Theology': 0,
    'Ethics & Capstone': 0,
  };
  for (const w of CURRICULUM) {
    totals[w.discipline] += w.targetHours;
  }
  return totals;
}
