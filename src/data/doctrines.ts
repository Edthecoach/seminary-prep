import {
  ChristologyPassage,
  DoctrineComparisonRow,
  TraditionKey,
} from '../types/seminary';

export const TRADITIONS: { key: TraditionKey; label: string; era: string }[] = [
  { key: 'catholic', label: 'Catholic', era: 'Patristic / Trent / Vatican II' },
  { key: 'orthodox', label: 'Eastern Orthodox', era: 'Seven Ecumenical Councils' },
  { key: 'reformed', label: 'Reformed', era: 'Calvin / Westminster / Heidelberg' },
  { key: 'wesleyan', label: 'Wesleyan / Arminian', era: 'Arminius / Wesley Quadrilateral' },
  { key: 'pentecostal', label: 'Pentecostal', era: 'Holiness / Azusa Street (1906)' },
];

export const DOCTRINE_MATRIX: DoctrineComparisonRow[] = [
  {
    id: 'scripture',
    doctrine: 'Scripture',
    guidingQuestion: 'How does divine authority operate in Scripture, Tradition, and interpretation?',
    traditions: {
      catholic:
        'Inspired, inerrant Word of God forming one sacred deposit with Sacred Tradition, authentically interpreted by the Magisterium (bishops in communion with the Pope).',
      orthodox:
        'The supreme written core within Holy Tradition—the living life of the Spirit in the Church, read liturgically alongside the Ecumenical Councils and Church Fathers.',
      reformed:
        'Sola Scriptura: the 66 canonical books are the sole infallible rule of faith and practice (norma normans); historic creeds and confessions are respected subordinate standards.',
      wesleyan:
        'Prima Scriptura: Scripture is primary and sufficient for salvation, illuminated and confirmed through the Wesleyan Quadrilateral (Scripture, Tradition, Reason, Experience).',
      pentecostal:
        'Fully inspired, authoritative Word of God, read canonically and expectantly as the living voice of the Spirit who still confirms the gospel with signs and transformation.',
    },
  },
  {
    id: 'christology',
    doctrine: 'Christology',
    guidingQuestion: 'How are the full divinity and full humanity of Jesus Christ confessed and emphasized?',
    traditions: {
      catholic:
        'Nicene-Chalcedonian orthodoxy: one divine Person (Logos) in two unconfused, unchangeable natures; strong emphasis on the Incarnation continuing sacramentally in the Eucharist.',
      orthodox:
        'Chalcedonian hypostatic union framed around cosmic redemption: Christ assumes full human nature to heal it ("that which is not assumed is not healed") and open the path to theosis.',
      reformed:
        'Chalcedonian two-natures confession emphasizing Christ’s mediatorial offices (Prophet, Priest, King) and the extra Calvinisticum (the eternal Son is not spatially confined to flesh).',
      wesleyan:
        'Classic Nicene-Chalcedonian orthodoxy highlighting Christ’s self-giving love, universal availability of His saving mediation, and His sinless humanity as exemplar and Lord.',
      pentecostal:
        'Full Nicene-Chalcedonian confession framed through the Fourfold/Fivefold Gospel: Jesus Christ as Savior, Sanctifier, Spirit-Baptizer, Healer, and Coming King.',
    },
  },
  {
    id: 'atonement',
    doctrine: 'Atonement',
    guidingQuestion: 'How does the death and resurrection of Christ accomplish reconciliation with God?',
    traditions: {
      catholic:
        'Christ’s loving obedience on the cross is a superabundant satisfaction and sacrifice to the Father, healing sin and meriting grace communicated through the Church’s sacraments.',
      orthodox:
        'Primarily Christus Victor and recapitulation: through death Christ tramples down death, breaks the tyranny of sin and evil powers, and restores incorruptibility to humanity.',
      reformed:
        'Centers on Penal Substitutionary Atonement—Christ bears the covenant curse and divine justice in place of His people—integrating Christus Victor and covenantal sacrifice.',
      wesleyan:
        'Integrates substitutionary and governmental/ransom dimensions: Christ dies genuinely for all humanity (unlimited atonement), vindicating God’s holy justice while making pardon open to all.',
      pentecostal:
        'Holistic substitutionary and Christus Victor atonement: the cross secures forgiveness of sin, victory over demonic oppression, and provisional healing ("by His stripes") in anticipation of full restoration.',
    },
  },
  {
    id: 'salvation',
    doctrine: 'Salvation & Grace',
    guidingQuestion: 'How do divine initiative, human response, justification, and sanctification relate?',
    traditions: {
      catholic:
        'Salvation is by grace alone as an ongoing transformative journey: justification includes both forgiveness and interior renewal, cooperating freely with grace in faith working through love.',
      orthodox:
        'Salvation is theosis (participation in the divine energies/life) via synergy—divine grace initiates and empowers while the human will freely cooperates in repentance and ascetic transformation.',
      reformed:
        'Monergistic grace (TULIP / Doctrines of Grace): unconditional election, forensic justification by faith alone through imputed righteousness, followed inevitably by lifelong sanctification and perseverance.',
      wesleyan:
        'Prevenient grace enables every person to respond freely to the gospel; justification by faith is paired with a robust pursuit of entire sanctification (perfect love toward God and neighbor).',
      pentecostal:
        'Conversion by grace through faith in Christ, followed by progressive holiness and an experiential empowerment by the Holy Spirit for bold witness and service.',
    },
  },
  {
    id: 'spirit',
    doctrine: 'Holy Spirit',
    guidingQuestion: 'What is the Spirit’s role in the Trinity, personal holiness, and charismatic gifts?',
    traditions: {
      catholic:
        'Proceeds from the Father and the Son (Filioque); animates the Church, guarantees doctrinal fidelity, bestows the sevenfold gifts in Confirmation, and welcomes charismatic renewal within ecclesial order.',
      orthodox:
        'Proceeds from the Father alone (rejecting the unilateral Filioque addition); invoked in the epiclesis of every liturgy to sanctify believers and transfigure creation.',
      reformed:
        'Applies Christ’s finished work through Word and Sacrament, regenerates the heart, illuminates Scripture, and produces sanctifying fruit (many lean cessationist or cautiously continuationist regarding miraculous sign gifts).',
      wesleyan:
        'Provides prevenient grace, assures believers through the "witness of the Spirit," and empowers Christian holiness and compassionate social transformation.',
      pentecostal:
        'Strongly continuationist: emphasizes Baptism in the Holy Spirit as an empowering encounter (classically evidenced by tongues or prophetic praise) and active practice of all 1 Corinthians 12–14 spiritual gifts today.',
    },
  },
  {
    id: 'church',
    doctrine: 'Church & Sacraments',
    guidingQuestion: 'What defines the visible Church and how do sacraments or ordinances function?',
    traditions: {
      catholic:
        'One visible institutional Church in apostolic succession under the Bishop of Rome; seven sacraments efficaciously confer grace (ex opere operato), with transubstantiation in the Eucharist.',
      orthodox:
        'Conciliar communion of autocephalous churches preserving apostolic succession; seven Holy Mysteries (sacraments) where Christ is truly present in the Eucharist without scholastic transubstantiation formulas.',
      reformed:
        'True church marked by pure preaching of the Word, right administration of two sacraments (Baptism, Lord’s Supper), and church discipline; Christ is spiritually and truly present in the Supper by the Spirit.',
      wesleyan:
        'Connectional fellowship of believers pursuing scriptural holiness; two sacraments (Baptism and Lord’s Supper) serve as genuine "means of grace" alongside prayer, Scripture, and fasting.',
      pentecostal:
        'Spirit-empowered missionary community gathered in dynamic worship; typically observes two ordinances (believer’s baptism by immersion and communion as memorial/covenant meal) plus anointing with oil for healing.',
    },
  },
];

export const CHRISTOLOGY_PASSAGES: ChristologyPassage[] = [
  {
    id: 'high-john-1',
    reference: 'John 1:1, 14',
    pole: 'high',
    excerpt:
      '“In the beginning was the Word, and the Word was with God, and the Word was God… And the Word became flesh and dwelt among us.”',
    emphasis:
      'Pre-existence, full eternal deity, and cosmic creative agency of the Logos before taking on human flesh ("from above").',
    synthesisNote:
      'Anchors Nicaea’s homoousios: the Son is not a created intermediary, yet verse 14 insists He truly became sarx (flesh), rejecting Docetism.',
  },
  {
    id: 'high-col-1',
    reference: 'Colossians 1:15–17',
    pole: 'high',
    excerpt:
      '“He is the image of the invisible God, the firstborn of all creation. For by him all things were created… and in him all things hold together.”',
    emphasis:
      'Cosmic supremacy of the Son as agent, goal, and sustainer of the entire created order.',
    synthesisNote:
      '“Firstborn” (prototokos) denotes rank and heirship rather than being first-created—precisely because “all things” were created through Him.',
  },
  {
    id: 'high-phil-2',
    reference: 'Philippians 2:6–7',
    pole: 'high',
    excerpt:
      '“Who, though he was in the form of God, did not count equality with God a thing to be grasped, but emptied himself, by taking the form of a servant.”',
    emphasis:
      'Voluntary self-humbling (kenosis) from pre-existent divine glory into genuine human servanthood, culminating in the divine Name (Kyrios).',
    synthesisNote:
      'Shows that incarnation is kenosis by addition (taking the form of a servant), not subtraction of divine nature.',
  },
  {
    id: 'low-acts-2',
    reference: 'Acts 2:22, 36',
    pole: 'low',
    excerpt:
      '“Jesus of Nazareth, a man attested to you by God with mighty works… God has made him both Lord and Christ, this Jesus whom you crucified.”',
    emphasis:
      'Begins with the historical Galilean ministry, Spirit-empowered deeds, crucifixion, and resurrection vindication ("from below").',
    synthesisNote:
      'Early kerygma highlights functional enthronement of the incarnate Messiah without denying pre-existence—protecting the concrete history of Jesus.',
  },
  {
    id: 'low-luke-2',
    reference: 'Luke 2:52',
    pole: 'low',
    excerpt:
      '“And Jesus increased in wisdom and in stature and in favor with God and man.”',
    emphasis:
      'Genuine human cognitive, physical, and relational development across childhood and youth.',
    synthesisNote:
      'Guards against Apollinarianism: Jesus possessed a real, growing human mind and soul, not merely a divine mind inhabiting a human shell.',
  },
  {
    id: 'low-mark-13',
    reference: 'Mark 13:32',
    pole: 'low',
    excerpt:
      '“But concerning that day or that hour, no one knows, not even the angels in heaven, nor the Son, but only the Father.”',
    emphasis:
      'Real human finitude and voluntary epistemic limitation during the Son’s earthly mission.',
    synthesisNote:
      'Chalcedon resolves this without dividing Christ into two persons: according to His human nature, the Son genuinely experienced limitation while remaining fully divine.',
  },
  {
    id: 'low-heb-5',
    reference: 'Hebrews 5:7–8',
    pole: 'low',
    excerpt:
      '“In the days of his flesh, Jesus offered up prayers and supplications, with loud cries and tears… Although he was a son, he learned obedience through what he suffered.”',
    emphasis:
      'Authentic human prayer, anguish, vulnerability, and moral faithfulness forged in suffering.',
    synthesisNote:
      'Paired with Hebrews 1:1–3, this demonstrates why full humanity is essential for soteriology: only a truly human High Priest can sympathize with and represent humanity.',
  },
];
